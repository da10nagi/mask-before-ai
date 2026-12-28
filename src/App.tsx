import { useState } from "react";
import { Button } from "./components/Button";

export default function App() {
  const [text, setText] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [selectedText, setSelectedText] = useState("");

  return (
    <main className="flex flex-col gap-4 items-center max-w-2xl mx-auto p-10">
      <h1 className="text-xl">Veil</h1>
      <textarea
        className="w-full rounded-lg border-2 border-gray-300 p-3 outline-none focus:border-black"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="AIに送りたい文章を貼ってください"
        rows={10}
      />
      <p>{text}</p>
      <Button variant="ghost" onClick={() => setIsLocked(true)}>文章を固定する</Button>
    </main>
  )
}