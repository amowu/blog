type Node = {
  type: string;
  lang?: string | null;
  value?: string | null;
  data?: object;
  children?: Node[];
};

/**
 * 把 ```mermaid 程式碼區塊轉成 `<pre class="mermaid">`，由瀏覽器端的
 * `MermaidRenderer` 畫成 SVG。
 *
 * 必須在 Expressive Code 之前攔下來，否則會被當成一般程式碼上色。
 * 這裡不輸出 raw `html` 節點（MDX 不支援），而是改成自訂節點並用
 * `data.hName` / `hChildren` 指定 hast 輸出，.md 與 .mdx 都適用，
 * 文字也會由 mdast-util-to-hast 自動跳脫。
 */
export function remarkMermaid() {
  return (tree: Node) => {
    function visit(node: Node | undefined) {
      if (!node) return;

      if (node.type === 'code' && node.lang === 'mermaid') {
        const source = node.value ?? '';
        node.type = 'mermaid';
        node.data = {
          hName: 'pre',
          hProperties: {
            className: ['mermaid'],
            // 原始碼不該進搜尋索引
            'data-pagefind-ignore': 'all',
          },
          hChildren: [{ type: 'text', value: source }],
        };
        return;
      }

      if (Array.isArray(node.children)) {
        for (const child of node.children) visit(child);
      }
    }

    visit(tree);
  };
}
