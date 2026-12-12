import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css"; // Import KaTeX styles in the component if not global

const remarkPlugins = [remarkMath];
const rehypePlugins = [[rehypeKatex, { strict: false }]] as any;

function MathDisplay({ latexString }: { latexString: string }) {
  return (
    <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins}>
      {latexString}
    </ReactMarkdown>
  );
}

export default MathDisplay;
