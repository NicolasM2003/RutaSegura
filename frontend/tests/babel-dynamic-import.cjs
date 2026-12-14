module.exports = function transformDynamicImport({ types }) {
  return {
    name: "jest-dynamic-import-to-promise-require",
    visitor: {
      CallExpression(path) {
        if (path.node.callee.type !== "Import") return;

        const source = path.node.arguments[0];
        path.replaceWith(
          types.callExpression(
            types.memberExpression(
              types.callExpression(
                types.memberExpression(types.identifier("Promise"), types.identifier("resolve")),
                [],
              ),
              types.identifier("then"),
            ),
            [
              types.arrowFunctionExpression(
                [],
                types.callExpression(types.identifier("require"), [source]),
              ),
            ],
          ),
        );
      },
    },
  };
};
