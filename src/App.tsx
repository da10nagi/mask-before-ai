import { useState } from "react";

export default function App() {
  const [text, setText] = useState("");

  return (
<main className="flex flex-col items-center max-w-2xl mx-auto p-10">
    <h1 className="text-xl">Veil</h1>
    <textarea
        className="w-full p-3"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="AIに送りたい文章を貼ってください"
        rows={10}
      />
      <p>{text}</p>
</main>
  )
}