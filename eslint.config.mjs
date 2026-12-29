import globals from "globals";
import ts from "typescript";
import tseslint from "typescript-eslint";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import eslintConfigPrettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";

// Наборы eslint-config-next рассчитаны на корень Next-приложения;
// в монорепозитории ограничиваем их путями apps/web.
const nextConfigs = nextCoreWebVitals.map((config) => {
  if (!config.rules) {
    return config;
  }
  const patterns = config.files ?? ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"];
  return {
    ...config,
    files: patterns.map((pattern) => `apps/web/${pattern}`),
  };
});

// Имена функций: булевы проверки (boolean или Promise<boolean>) начинаются
// с is/are/has/have/can; остальным функциям эти префиксы запрещены.
// Требование «глагол первым словом» для не-булевых функций — конвенция ревью.
const PREDICATE_PREFIX = /^(is|are|has|have|can)([A-Z]|$)/;

const getFunctionReturnType = (functionNode, services) => {
  const checker = services.program.getTypeChecker();
  const tsNode = services.esTreeNodeToTSNodeMap.get(functionNode);
  const functionType = checker.getTypeAtLocation(tsNode);
  const [signature] = functionType.getCallSignatures();
  return signature ? checker.getReturnTypeOfSignature(signature) : undefined;
};

const isBooleanReturnType = (returnType) => {
  if (returnType.flags & ts.TypeFlags.BooleanLike) {
    return true;
  }
  const [argument] = returnType.typeArguments ?? [];
  return (
    returnType.symbol?.name === "Promise" &&
    Boolean(argument && argument.flags & ts.TypeFlags.BooleanLike)
  );
};

const predicateNamingRule = {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Булевы функции именуются с is/are/has/have/can, остальные — без этих префиксов",
    },
    schema: [],
    messages: {
      booleanPrefixRequired:
        "Булева функция '{{name}}' должна начинаться с is/are/has/have/can.",
      booleanPrefixForbidden:
        "Функция '{{name}}' не возвращает boolean; префиксы is/are/has/have/can зарезервированы для булевых проверок.",
    },
  },
  create(context) {
    const services = context.sourceCode.parserServices;
    if (!services?.program || !services.esTreeNodeToTSNodeMap) {
      return {};
    }

    const checkFunctionName = (nameNode, functionNode) => {
      if (!nameNode || nameNode.type !== "Identifier") {
        return;
      }
      const returnType = getFunctionReturnType(functionNode, services);
      if (!returnType) {
        return;
      }
      const hasPredicatePrefix = PREDICATE_PREFIX.test(nameNode.name);
      if (isBooleanReturnType(returnType) && !hasPredicatePrefix) {
        context.report({
          node: nameNode,
          messageId: "booleanPrefixRequired",
          data: { name: nameNode.name },
        });
      }
      if (!isBooleanReturnType(returnType) && hasPredicatePrefix) {
        context.report({
          node: nameNode,
          messageId: "booleanPrefixForbidden",
          data: { name: nameNode.name },
        });
      }
    };

    return {
      FunctionDeclaration(node) {
        checkFunctionName(node.id, node);
      },
      VariableDeclarator(node) {
        if (
          node.init &&
          (node.init.type === "ArrowFunctionExpression" ||
            node.init.type === "FunctionExpression")
        ) {
          checkFunctionName(node.id, node.init);
        }
      },
      MethodDefinition(node) {
        if (node.kind !== "constructor") {
          checkFunctionName(node.key, node.value);
        }
      },
    };
  },
};

export default tseslint.config(
  {
    ignores: ["**/dist/**", "**/.next/**", "coverage/**", "out/**"],
  },
  ...nextConfigs,
  {
    files: ["apps/web/**/*.{js,jsx,mjs,ts,tsx}"],
    rules: {
      // App Router лежит в apps/web/src/app, а не в pages/ корне репозитория.
      "@next/next/no-html-link-for-pages": ["error", "apps/web/src/app"],
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    extends: [...tseslint.configs.recommendedTypeChecked],
    plugins: {
      local: { rules: { "predicate-naming": predicateNamingRule } },
      "simple-import-sort": simpleImportSort,
    },
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ["apps/web/next.config.ts"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Запрет любых приведений типов: as, <T>value и as const.
      // Сужение — предикатами и guard'ами, литеральные типы — объявлением const.
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      // consistent-type-assertions пропускает as const — добираем селектором.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "TSAsExpression > TSTypeReference.typeAnnotation > Identifier[name='const']",
          message:
            "Приведения запрещены, включая as const; литеральный тип задаётся объявлением const.",
        },
      ],
      // Функции не длиннее 40 строк; считаются все строки, включая пустые и комментарии.
      "max-lines-per-function": ["error", { max: 40 }],
      "local/predicate-naming": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
    },
  },
  {
    files: ["apps/api/**/*.ts"],
    languageOptions: { globals: { ...globals.node } },
  },
  // Exceptions 
  {
    files: ["apps/api/**/*.spec.ts", "apps/api/test/**/*.e2e-spec.ts"],
    rules: {
      "max-lines-per-function": "off",
    },
  },
  eslintConfigPrettier,
);
