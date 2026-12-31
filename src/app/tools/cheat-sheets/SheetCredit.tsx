import tools from "../tools.module.css";

const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };

/** The license asks for the authors, the license itself, the source and a note on changes */
export default function SheetCredit({ source = "https://github.com/Fechin/reference" }: { source?: string }) {
  return (
    <p className={tools.notice}>
      Cheat sheets by{" "}
      <a href="https://cheatsheets.zip" {...NEW_TAB}>
        Fechin and the contributors of Reference
      </a>{" "}
      (first published as QuickRef.ME), under{" "}
      <a href="https://github.com/Fechin/reference/blob/main/LICENSE" {...NEW_TAB}>
        GPL-3.0
      </a>
      . OpenVals changed the layout and left out images and embedded pages.{" "}
      <a href={source} {...NEW_TAB}>
        See the original
      </a>
      .
    </p>
  );
}
