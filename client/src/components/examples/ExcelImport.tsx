import ExcelImport from "../ExcelImport";

export default function ExcelImportExample() {
  return (
    <div className="max-w-sm p-4">
      <ExcelImport onImport={(file) => console.log("Import file:", file.name)} />
    </div>
  );
}
