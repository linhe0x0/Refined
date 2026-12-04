const noComments = {
  meta: {
    messages: {
      unexpected: "Comments are not allowed.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ node: comment, messageId: "unexpected" });
        }
      },
    };
  },
};

const plugin = {
  meta: {
    name: "refined",
  },
  rules: {
    "no-comments": noComments,
  },
};

export default plugin;
