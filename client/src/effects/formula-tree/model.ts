import { correlation } from '../core/series'
import type { Random } from '../core/random'

/** 公式可以用幾種過去的數字 */
const FEATURES = 6
/** 用來挑公式的天數；沒看過的日子也是這麼多 */
const DAYS = 90
const POPULATION = 130
/** 每次隨便抓幾條公式，最好的那一條生下一代 */
const TOURNAMENT = 4
const MAX_DEPTH = 5
const MAX_SIZE = 23
/** 公式每長一點就扣一點分數 */
const LENGTH_COST = 0.002

/** 除以接近零的數會爆掉，直接當成 1 */
const OPERATIONS = {
  '+': (a: number, b: number) => a + b,
  '−': (a: number, b: number) => a - b,
  '×': (a: number, b: number) => a * b,
  '÷': (a: number, b: number) => (Math.abs(b) < 0.05 ? 1 : a / b),
  max: (a: number, b: number) => Math.max(a, b),
  min: (a: number, b: number) => Math.min(a, b),
}

type Operation = keyof typeof OPERATIONS
const NAMES = Object.keys(OPERATIONS) as Operation[]

/** 一棵樹就是一條公式：葉子是過去的數字或常數，其餘是加減乘除 */
export type Tree =
  | { feature: number }
  | { constant: number }
  | { name: Operation, left: Tree, right: Tree }

type Row = readonly number[]
export interface Score {
  /** 和明天的漲跌有多同步 */
  tuned: number
  fresh: number
}

interface Formula extends Score {
  tree: Tree
  fitness: number
}

export function evaluate(tree: Tree, row: Row): number {
  if ('feature' in tree) return row[tree.feature]
  if ('constant' in tree) return tree.constant

  return OPERATIONS[tree.name](evaluate(tree.left, row), evaluate(tree.right, row))
}

export const sizeOf = (tree: Tree): number => ('name' in tree ? 1 + sizeOf(tree.left) + sizeOf(tree.right) : 1)
export const depthOf = (tree: Tree): number =>
  ('name' in tree ? 1 + Math.max(depthOf(tree.left), depthOf(tree.right)) : 0)

function createTree(random: Random, depth: number): Tree {
  if (depth > 0 && random.next() < 0.85) {
    return { name: random.pick(NAMES), left: createTree(random, depth - 1), right: createTree(random, depth - 1) }
  }

  return random.next() < 0.8 ? { feature: random.index(FEATURES) } : { constant: random.range(-1, 1) }
}

/** 隨便走到樹裡的某一段 */
function pickPart(random: Random, tree: Tree): Tree {
  let part = tree

  while ('name' in part && random.next() < 0.7) part = random.next() < 0.5 ? part.left : part.right

  return part
}

/** 把樹裡隨便一段換成 part */
function graft(random: Random, tree: Tree, part: Tree): Tree {
  if (!('name' in tree) || random.next() < 0.3) return part

  return random.next() < 0.5
    ? { ...tree, left: graft(random, tree.left, part) }
    : { ...tree, right: graft(random, tree.right, part) }
}

function createDays(random: Random, link: number) {
  const rows = Array.from({ length: DAYS }, () => Array.from({ length: FEATURES }, random.gauss))

  return { rows, moves: rows.map(([first]) => link * first + Math.sqrt(1 - link * link) * random.gauss()) }
}

/** 讓公式一代一代配種，留下最會猜「調過的日子」的；再拿沒看過的日子考它 */
export function createBreeder(random: Random, link: number) {
  const [tuned, fresh] = [createDays(random, link), createDays(random, link)]
  const against = (tree: Tree, { rows, moves }: typeof tuned) => correlation(rows.map((row) => evaluate(tree, row)), moves)

  const judge = (tree: Tree): Formula => {
    const guess = against(tree, tuned)
    /** 猜反了就反過來用 */
    const side = Math.sign(guess) || 1

    return { tree, tuned: Math.abs(guess), fresh: side * against(tree, fresh), fitness: Math.abs(guess) - sizeOf(tree) * LENGTH_COST }
  }
  const rank = (trees: readonly Tree[]) => trees.map(judge).sort((a, b) => b.fitness - a.fitness)
  let formulas = rank(Array.from({ length: POPULATION }, () => createTree(random, 1 + random.index(3))))

  const parent = (): Tree =>
    formulas[Math.min(...Array.from({ length: TOURNAMENT }, () => random.index(formulas.length)))].tree
  const child = (): Tree => {
    const tree = graft(random, parent(), random.next() < 0.75 ? pickPart(random, parent()) : createTree(random, 2))

    return depthOf(tree) <= MAX_DEPTH && sizeOf(tree) <= MAX_SIZE ? tree : parent()
  }

  return {
    best: () => formulas[0],
    /** 這一代裡面隨便幾條的成績 */
    others: (count: number): Score[] => Array.from({ length: count }, () => random.pick(formulas)),
    breed: () => {
      const [first, second] = formulas

      formulas = rank([first.tree, second.tree, ...Array.from({ length: POPULATION - 2 }, child)])
    },
  }
}
