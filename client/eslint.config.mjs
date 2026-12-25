/**
 * eslint.config.mjs
 *
 * 專案 ESLint 設定 — Next.js 16 + React 19 + TypeScript 6 (Strict)
 * 參考標準：Google TypeScript Style Guide · Airbnb · TypeScript ESLint recommended
 *
 * 設定區塊順序（Flat Config 後蓋前，TypeScript 覆寫務必排最後）：
 *   1. Ignore          忽略檔案
 *   2. Language        語言選項（TypeScript / JavaScript）
 *   3. React & Hooks   React JSX + Hooks 規則
 *   4. Next.js         Core Web Vitals 規則
 *   5. Shared Rules    通用品質與格式規則（JS/TS 共用）
 *   6. TypeScript      TypeScript 專屬規則覆寫（需排在 Shared 之後）
 *   7. Local           特效、腳本與測試的例外
 */

import nextPlugin from '@next/eslint-plugin-next'
import tsPlugin from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'
import importPlugin from 'eslint-plugin-import'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'

export default [

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 1. Ignore — 排除非源碼目錄
   * ─────────────────────────────────────────────────────────────────────────
   */
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'dist/**',
      'build/**',
      'test-results/**',
      'playwright-report/**',
      '**/.env*',
      '**/*.d.ts',
      'public/**',
    ],
  },

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 2. Language Options — 語言解析器設定
   * ─────────────────────────────────────────────────────────────────────────
   */

  /** TypeScript 檔案使用 @typescript-eslint/parser */
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
        /**
         * 啟用 type-aware linting（需要 tsconfig.json）
         * 效能較慢，建議僅在 CI 階段開啟；
         * 開啟後可解鎖 no-floating-promises / prefer-nullish-coalescing 等規則。
         */
        /*
         * project: true,
         * tsconfigRootDir: import.meta.dirname,
         */
      },
    },
  },

  /** JavaScript / ESM 設定檔使用預設解析器 */
  {
    files: ['**/*.js', '**/*.jsx', '**/*.mjs'],
    languageOptions: {
      parserOptions: {
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
    },
  },

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 3. React & Hooks — JSX 格式規範 + Hooks 正確性規則
   * ─────────────────────────────────────────────────────────────────────────
   */
  {
    plugins: {
      react,
      'react-hooks': reactHooks,
    },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.recommended.rules,
      /*
       * react-hooks v7 的 recommended 包含 Meta 內部 React Compiler 規則（set-state-in-effect 等）
       * FAANG 標準只採用以下 2 條經典規則；其餘 Compiler 規則保留為 off
       */
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      /* -- JSX 格式 -- */

      /*
       * JSX 屬性使用雙引號；JS 字串使用單引號（Airbnb / Google 標準）
       * e.g. <Component className="foo" data-id={bar} />
       */
      'jsx-quotes': ['error', 'prefer-double'],
      // React 17+ JSX Transform 不需要 import React，此規則必須關閉
      'react/react-in-jsx-scope': 'off',
      // 禁止多餘的 displayName（App Router RSC 不需要，僅警告）
      'react/display-name': 'warn',
      // 子元素之間禁止空格錯位
      'react/jsx-child-element-spacing': 'error',
      // 結尾括號對齊開頭標籤所在行首
      'react/jsx-closing-bracket-location': ['error', 'line-aligned'],
      // 大括號內不加空格 { value }
      'react/jsx-curly-spacing': ['error', { when: 'never', children: true }],
      // JSX 縮排 2 空格（FAANG TypeScript / Next.js 標準；與 indent 規則一致）
      'react/jsx-indent': ['error', 2],
      // key prop 缺失視為錯誤（渲染正確性，不只是風格）
      'react/jsx-key': 'error',
      // 多行 JSX 每行最多一個 prop
      'react/jsx-max-props-per-line': ['error', { maximum: 1, when: 'multiline' }],
      // Props 之間不允許多餘空格
      'react/jsx-props-no-multi-spaces': 'error',
      // Props 依字母排序（callback 與 shorthand 排最後，保留字排最前）
      'react/jsx-sort-props': ['warn', {
        callbacksLast: true,
        shorthandLast: true,
        reservedFirst: true,
        locale: 'auto',
      }],
      // 標籤空格格式一致
      'react/jsx-tag-spacing': ['error', {
        closingSlash: 'never',
        beforeSelfClosing: 'always',
        afterOpening: 'never',
        beforeClosing: 'never',
      }],
      // 多行 JSX 必須用括號包住
      'react/jsx-wrap-multilines': ['error', {
        return: 'parens-new-line',
        arrow: 'parens-new-line',
        logical: 'parens-new-line',
      }],
      // JSX 變數宣告後若未用於 JSX 輸出則警告
      'react/jsx-uses-vars': 'warn',
      // 自閉合標籤格式一致
      'react/self-closing-comp': ['error', { component: true, html: false }],

      /* -- React 正確性 -- */

      // 禁止用陣列索引作為 key
      'react/no-array-index-key': 'warn',
      // 防止未轉義 HTML 實體
      'react/no-unescaped-entities': 'warn',

      /*
       * -- React Hooks 正確性 --
       * exhaustive-deps 為正確性規則，FAANG 標準不允許關閉
       */
      // 與區塊 3 React & Hooks 的顯式宣告相同，此處不重複
    },
  },

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 4. Next.js — Core Web Vitals + SEO 規則
   * ─────────────────────────────────────────────────────────────────────────
   */
  {
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      // 禁止用 <a> 做客戶端路由（應使用 <Link>）
      '@next/next/no-html-link-for-pages': 'error',
      // 禁止 <img>（應使用 <Image>，LCP 優化與流量節省）
      '@next/next/no-img-element': 'error',
    },
  },

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 5. Shared Rules — 通用品質 / 變數 / 格式 / Import 規則（JS + TS 共用）
   * ─────────────────────────────────────────────────────────────────────────
   */
  {
    files: ['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx', '**/*.mjs'],
    plugins: { import: importPlugin },
    settings: {
      'import/resolver': {
        typescript: { alwaysTryTypes: true },
        node: true,
      },
    },
    rules: {

      /* ── Code Quality ─────────────────────────────────────────────────── */

      // Array methods（map/filter/reduce）的 callback 必須有 return
      'array-callback-return': 'error',
      // 圈複雜度上限；FAANG 標準為 10–15，此處取 15 兼顧彈性
      complexity: ['warn', 15],
      // 函式回傳值必須統一（避免部分分支忘記 return）
      'consistent-return': 'error',
      // 區塊巢狀層數上限（Guard Clause 模式可降低層數）
      'max-depth': ['warn', 3],
      // 函式最大行數 — 與 copilot-instructions.md 保持一致
      'max-lines-per-function': ['warn', { max: 50 }],
      // 函式最多 3 個參數，超過請改用物件傳遞
      'max-params': ['warn', 3],
      // 每行最多一個語句
      'max-statements-per-line': ['error', { max: 1 }],
      // 禁止 console.log（保留 warn / error / info 供日誌使用）
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      // [SECURITY] 禁用 eval
      'no-eval': 'error',
      // [SECURITY] 禁用 javascript: 偽協議（防 XSS）
      'no-script-url': 'error',
      // 禁止拋出非 Error 物件
      'no-throw-literal': 'error',
      // 提醒技術債備忘錄（TODO / FIXME / XXX）
      'no-warning-comments': ['warn', { terms: ['todo', 'fixme', 'xxx'], location: 'start' }],

      /* ── Variables & Declarations ─────────────────────────────────────── */

      // 禁止使用未宣告的變數（TS 會覆寫此規則，此處作為 JS 保底）
      'no-undef': 'error',
      // 檢查未使用的變數（底線前綴可豁免）
      'no-unused-vars': ['warn', {
        vars: 'all',
        args: 'after-used',
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],
      // 禁止在宣告前使用（class / variable 嚴格；function 因提升可豁免）
      'no-use-before-define': ['error', {
        functions: false,
        classes: true,
        variables: true,
        allowNamedExports: false,
      }],
      // 禁止 var，統一使用 const / let
      'no-var': 'error',
      // 值不再重新賦值時，強制使用 const
      'prefer-const': 'error',

      /* ── Formatting & Style ───────────────────────────────────────────── */

      // 箭頭函式主體可省略 {} 時就省略
      'arrow-body-style': ['error', 'as-needed'],
      // 箭頭函式參數一律加括號
      'arrow-parens': ['error', 'always'],
      // 箭頭符號前後要有空格
      'arrow-spacing': ['warn', { before: true, after: true }],
      // 語句區塊 {} 內部空格
      'block-spacing': ['error', 'always'],
      // 大括號風格（1tbs，允許單行）
      'brace-style': ['error', '1tbs', { allowSingleLine: true }],
      // 多行結尾逗號
      'comma-dangle': ['error', 'always-multiline'],
      // 逗號後空格
      'comma-spacing': ['error', { before: false, after: true }],
      // 逗號放行尾
      'comma-style': ['error', 'last'],
      // 縮排 2 空格（FAANG TypeScript 標準），switch case 縮進 1 層
      indent: ['error', 2, { SwitchCase: 1 }],
      // 物件 key 冒號後空格
      'key-spacing': ['error', { beforeColon: false, afterColon: true, mode: 'strict' }],
      // 關鍵字前後空格
      'keyword-spacing': ['error', { before: true, after: true }],
      // 強制 Unix 換行
      'linebreak-style': ['error', 'unix'],
      // 多行註解使用 /* */ 星號區塊格式
      'multiline-comment-style': ['error', 'starred-block'],
      // 禁止多餘空格（行尾註解除外）
      'no-multi-spaces': ['error', { ignoreEOLComments: true }],
      // 禁用 Tab 縮排
      'no-tabs': 'error',
      // 禁止行尾空格
      'no-trailing-spaces': ['error', { skipBlankLines: false, ignoreComments: false }],
      // 物件大括號內加空格 { key: value }
      'object-curly-spacing': ['error', 'always'],
      // 運算子換行位置（三元運算子 ? : 例外，放行首）
      'operator-linebreak': ['error', 'after', {
        overrides: { '?': 'before', ':': 'before' },
      }],
      // 使用單引號；內容本身有單引號時可以用雙引號，否則 Tailwind 認不得跳脫後的 class
      quotes: ['warn', 'single', { avoidEscape: true }],
      // 禁止分號（No Semicolon 風格）
      semi: ['error', 'never'],
      // 分號後空格
      'semi-spacing': ['error', { before: false, after: true }],
      // 語句區塊 {} 前空格
      'space-before-blocks': ['error', 'always'],
      // 函式括號前空格規則
      'space-before-function-paren': ['error', {
        anonymous: 'never',
        named: 'never',
        asyncArrow: 'always',
      }],
      // 小括號內不加空格
      'space-in-parens': ['error', 'never'],
      // 中綴運算符兩側加空格
      'space-infix-ops': ['error', { int32Hint: false }],
      // 一元運算符空格（words 類要加；symbols 類不加）
      'space-unary-ops': ['error', { words: true, nonwords: false }],
      // // 或 /* 後保持一致空格
      'spaced-comment': ['error', 'always', { block: { balanced: true } }],
      // 模板字串大括號內不加空格
      'template-curly-spacing': ['error', 'never'],
      // 禁止屬性存取前有空格 obj .prop
      'no-whitespace-before-property': 'error',

      /* ── Arrays & Objects ─────────────────────────────────────────────── */

      // 陣列括號內不加空格
      'array-bracket-spacing': ['error', 'never', {
        arraysInArrays: false,
        objectsInArrays: false,
        singleValue: false,
      }],
      // 計算屬性括號內不加空格 obj[key]
      'computed-property-spacing': ['error', 'never'],
      // 物件大括號換行一致性
      'object-curly-newline': ['error', {
        ObjectExpression: { multiline: true, consistent: true },
        ObjectPattern: { multiline: true, consistent: true },
        ImportDeclaration: { multiline: true, consistent: true },
        ExportDeclaration: { multiline: true, consistent: true },
      }],
      // 屬性名稱僅在必要時加引號
      'quote-props': ['error', 'as-needed'],

      /* ── Functions ────────────────────────────────────────────────────── */

      // 函式括號換行風格一致
      'function-paren-newline': ['error', 'consistent'],
      // 禁止空函式（TypeScript 版本在 TS 區塊會覆寫）
      'no-empty-function': 'error',

      /* ── Classes ──────────────────────────────────────────────────────── */

      // 一個檔案最多一個 class
      'max-classes-per-file': ['error', 1],
      // 禁止重複命名的 class 成員
      'no-dupe-class-members': 'error',
      // class 成員之間保留空行
      'lines-between-class-members': ['error', 'always'],

      /* ── Control Flow ─────────────────────────────────────────────────── */

      // Guard Clause：if 內有 return 則不允許 else
      'no-else-return': 'error',
      // 禁止單獨的 if-in-else（建議改為 else if）
      'no-lonely-if': 'error',
      // 強制使用 === 與 !==
      eqeqeq: ['error', 'always'],
      // curly：多行語句才強制加大括號
      curly: ['error', 'multi-line'],
      // 單行語句必須與控制敘述同行
      'nonblock-statement-body-position': ['error', 'beside'],
      // 禁止 Yoda 條件（常數必須在右側）
      yoda: ['error', 'never'],
      // 禁止 super() 前使用 this
      'no-this-before-super': 'error',

      /* ── Switch ───────────────────────────────────────────────────────── */

      // 禁止重複 case
      'no-duplicate-case': 'warn',
      // 防止意外 fallthrough（遺漏 break / return）
      'no-fallthrough': 'warn',

      /* ── Padding & Line Breaks ────────────────────────────────────────── */
      'padding-line-between-statements': ['warn',
        // directive（'use client' / 'use strict'）後空一行
        { blankLine: 'always', prev: 'directive', next: '*' },
        { blankLine: 'never', prev: 'directive', next: 'directive' },
        // import 區塊：連續 import 不空行，import 後接其他語句則空行
        { blankLine: 'always', prev: 'import', next: '*' },
        { blankLine: 'never', prev: 'import', next: 'import' },
        // export 後接其他語句空一行；連續 export 不限制，多行的 export 之間留白比較好讀
        { blankLine: 'always', prev: 'export', next: '*' },
        { blankLine: 'any', prev: 'export', next: 'export' },
        // function 定義後空一行
        { blankLine: 'always', prev: 'function', next: '*' },
        // 連續變數宣告不空行；宣告後接其他語句則空行
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
      ],

      /* ── Comments ─────────────────────────────────────────────────────── */

      /*
       * 提醒 TODO / FIXME / XXX 技術債備忘錄不可無限期存在
       * （由 no-warning-comments 在 Code Quality 段落統一處理，此處不重複）
       */

      /* ── Import Order ─────────────────────────────────────────────────── */

      // import 排序：內建 → 外部 → 內部 alias → 相對路徑 → 樣式
      'import/order': ['warn', {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'object', 'type'],
        pathGroups: [{
          pattern: '@/**',
          group: 'internal',
          position: 'after',
        }],
        // 防止 pathGroups 誤判 Node.js 內建模組
        pathGroupsExcludedImportTypes: ['builtin'],
        // 同一 group 內部按字母升序排列
        alphabetize: { order: 'asc', caseInsensitive: true },
        // 不同 group 之間不強制空行（由 padding-line-between-statements 處理）
        'newlines-between': 'never',
      }],
    },
  },

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 6. TypeScript Overrides — TS 專屬規則（覆寫 Shared Rules，必須排最後）
   *
   *    原則：有 @typescript-eslint 版本的規則，停用 base ESLint 版本，
   *    啟用 TS-aware 版本，避免誤報與漏報。
   * ─────────────────────────────────────────────────────────────────────────
   */
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: { '@typescript-eslint': tsPlugin },
    rules: {

      /* -- 停用 Base / 啟用 TS-aware 版本 -- */

      // no-unused-vars → @typescript-eslint/no-unused-vars
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', {
        vars: 'all',
        args: 'after-used',
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
        caughtErrorsIgnorePattern: '^_',
      }],

      // no-use-before-define → @typescript-eslint/no-use-before-define
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': ['error', {
        functions: false,
        classes: true,
        variables: true,
      }],

      // no-empty-function → @typescript-eslint/no-empty-function
      'no-empty-function': 'off',
      '@typescript-eslint/no-empty-function': 'error',

      /* -- TypeScript 品質規則 -- */

      /*
       * TypeScript 本身已進行未定義識別符檢查，ESLint no-undef 在 TS 檔中會產生誤報
       * （HTMLDivElement、HTMLFormElement、setInterval、console 等全域型別皆由 TypeScript 管理）
       */
      'no-undef': 'off',
      // 元件的 props 由型別檢查，不需要 propTypes
      'react/prop-types': 'off',

      // 禁止 any（strict mode 核心規則）
      '@typescript-eslint/no-explicit-any': 'error',
      // 避免 ! 非空斷言（優先使用條件檢查或 optional chain）
      '@typescript-eslint/no-non-null-assertion': 'warn',
      // import type 與 value import 分開（有利於 tree-shaking）
      '@typescript-eslint/consistent-type-imports': ['error', {
        prefer: 'type-imports',
        disallowTypeAnnotations: false,
      }],

      /**
       * 以下規則需要 parserOptions.project: true（type-aware linting）
       * 效能較慢，建議在 CI 階段透過獨立 tsconfig.eslint.json 開啟。
       *
       * '@typescript-eslint/no-floating-promises': 'error',
       * '@typescript-eslint/no-misused-promises': 'error',
       * '@typescript-eslint/prefer-nullish-coalescing': 'warn',
       * '@typescript-eslint/prefer-optional-chain': 'warn',
       */
    },
  },

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * 7. Local — 特效、腳本與測試的例外
   * ─────────────────────────────────────────────────────────────────────────
   */

  /** 繪圖程式的參數大多是座標，一格畫面從頭到尾寫在一起比拆散好讀 */
  {
    files: ['src/effects/**'],
    rules: {
      complexity: 'off',
      'max-depth': 'off',
      'max-lines-per-function': ['warn', { max: 100, skipBlankLines: true, skipComments: true }],
      'max-params': ['warn', 7],
    },
  },

  /** Node 腳本；effects/ 底下的腳本另外有一部分在瀏覽器裡執行 */
  {
    files: ['scripts/**', '*.mjs'],
    languageOptions: {
      globals: Object.fromEntries([
        'AbortSignal', 'Buffer', 'URL', 'URLSearchParams', 'clearTimeout', 'console', 'document',
        'fetch', 'performance', 'process', 'requestAnimationFrame', 'setTimeout', 'window',
      ].map((name) => [name, 'readonly'])),
    },
    rules: { 'max-lines-per-function': ['warn', { max: 70, skipBlankLines: true, skipComments: true }] },
  },

  /** 測試：describe 會包住整個檔案，行數沒有意義 */
  {
    files: ['test/**'],
    rules: { 'max-lines-per-function': 'off' },
  },

]
