import { NaturalLanguageInput } from "../NaturalLanguageInput";

export default function NaturalLanguageInputExample() {
  return (
    <div className="p-4 bg-background">
      <NaturalLanguageInput onGenerate={(prompt) => console.log("Generated:", prompt)} />
    </div>
  );
}
