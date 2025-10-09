import { useState, useEffect } from "react";

import {
  Code,
  Play,
  RotateCcw,
  CheckCircle,
  Clipboard,
  Loader2,
} from "lucide-react";

import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { dracula } from "@uiw/codemirror-theme-dracula";

import { cleanCodeBlock } from "./helper.js";

function App() {
  const [aiReady, setAiReady] = useState(false); // used for checking the ai is ready for code or not

  const [inputCode, setInputCode] = useState(
    `function helloworld(){\n console.log("Hello, World!");\n}`
  ); // use for store data inside the input data

  const [outputCode, setOutputCode] = useState(""); // use for showing the converted code

  const [targetLang, setTargetLang] = useState("Python"); // use for selecting the target language

  const [loading, setLoading] = useState(false); // for loading section

  const [feedback, setFeedBack] = useState(""); // use for giving a message for error or success

  useEffect(() => {
    const checkready = setInterval(() => {
      if (window?.puter?.ai.chat) {
        setAiReady(true);
        clearInterval(checkready);
      }
    }, 300);
    return () => clearInterval(checkready);
  }, []);
  // useEffect here is used to check for our ai.chat function is exist in window object
  // and setinterval will check every 300ms it is present (if present the value to setAiReady will get True )
  // or not and whenever the function got found in will return a function that clear the interval

  const handleConvert = async () => {
    if (!inputCode.trim()) {
      setFeedBack("Please enter some code to convert"); // here we are checking input has some code it will trim the extra space and if not the feedback a message
      return;
    }
    if (!aiReady) {
      setFeedBack("Ai is not ready yet. Kindly Wait a little bit"); // here we are checking if the ai is ready or not if it is not ready a feedback message will appear and return
      return;
    }

    setLoading(true); // Loading state true
    setFeedBack(""); // clearing the feedback
    setOutputCode(""); // clearing the outputCode

    try {
      const res = await window.puter.ai.chat(
        `Convert the  ${inputCode} following code into ${targetLang}. only return the code and don't wrap it into string, no explanations,.`
      ); // here we are storing a our result into a response variable

      // console.log(res);

      const reply =
        typeof res === "string"
          ? res
          : res?.message?.content ||
            res?.message?.map((m) => m.content).join("\n") ||
            "";
      //(in the reply variable if the type of res is a string it will pass
      // or is the res is a arrya having a message property we will take its content and then pass it
      // if the res.message is an array then we map the content and join it with new line (\n) )

      if (!reply.trim()) throw new Error("Empty response from AI"); // if reply is there we will trim the extra spaces otherwise throw a new error

      setOutputCode(cleanCodeBlock(reply.trim())); // setting the output.
      setFeedBack("Conversion successfully !"); // showing the success message.
    } catch (err) {
      console.error("Conversion error:", err);
      setFeedBack(`ERROR : ${err.message}`); // showing error.
    }

    setLoading(false);
  };

  const handleReset = () => {
    setInputCode(`function helloworld(){\n console.log("Hello, World!");\n}`);
    setOutputCode("");
    setFeedBack("");
  };

  const handleCopy = async () => {
    if (outputCode) {
      await navigator.clipboard.writeText(outputCode);
      setFeedBack("Copy to clipboard!");
    }
  };

  const getLanguageExtensions = (lang) => {
    switch (lang) {
      case "Python":
        return [python()];
      case "Java":
        return [java()];
      case "C++":
        return [cpp()];
      case "Javascript":
        return [javascript({ jsx: true })];
      default:
        [];
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 flex flex-col items-center justify-center p-6 gap-10 relative overflow-hidden">
      <h1 className="text-5xl sm:text-7xl font-extrabold bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 bg-clip-text text-transparent text-center drop-shadow-lg relative">
        AI Code Converter
      </h1>

      <div className="flex flex-col sm:flex-row gap-4 justify-center relative z-10">
        {" "}
        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="bg-slate-900/50 text-white px-4 py-2 rounded-xl border border-slate-700 shadow-lg backdrop-blur-md cursor-pointer"
        >
          {["Python", "Java", "C++", "JavaScript"].map((lang) => (
            <option value={lang} key={lang}>
              {lang}
            </option>
          ))}
        </select>
        <button
          onClick={handleConvert}
          disabled={!aiReady || loading}
          className="px-6 py-3 bg-green-400 hover:bg-green-300 text-white font-semibold rounded-2xl transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Play className="w-5 h-5" />
          )}
          {loading ? "Converting...." : "Convert"}
        </button>
        <button
          onClick={handleReset}
          disabled={loading}
          className="px-6 py-3 bg-red-500 hover:bg-red-400 text-white font-semibold rounded-2xl transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-7xl relative z-10">
        <div className="bg-slate-900/50 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
          {" "}
          <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700 flex items-center gap-2">
            <Code className="w-5 h-5 text-cyan-400" />
            <span className="text-white font-semibold"> Input Code </span>
          </div>
          <CodeMirror
            value={inputCode}
            height="420px"
            extensions={[javascript({ jsx: true })]}
            theme={dracula}
            onChange={(val) => setInputCode(val)}
          />
        </div>
        <div className="bg-slate-900/80 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md flex flex-col">
          {/* <div className="bg-slate-900/50 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md flex flex-col"> */}{" "}
          <div className="bg-slate-800/80 px-4 py-3 border-b border-slate-700 flex items-center  gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span className="text-white font-semibold">
              {" "}
              Converted Code ({targetLang}){" "}
            </span>
            <button
              onClick={handleCopy}
              disabled={!outputCode}
              className="flex items-center gap-1 text-sm px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg disabled:opacity-50 cursor-pointer"
            >
              {<Clipboard className="w-5 h-5" />}
            </button>
          </div>
          <CodeMirror
            value={outputCode}
            height="420px"
            extensions={getLanguageExtensions(targetLang)}
            theme={dracula}
            editable={false}
          />
        </div>
        {/* </div> */}
      </div>
      {feedback && (
        <p
          className={`text-zinc-100 font-sans drop-shadow-md relative z-10  ${feedback.includes(
            "successfully !" || feedback.includes("Copied")
              ? "text-emerald-400"
              : feedback.startsWith("Error")
              ? "text-red-400"
              : "text-cyan-400"
          )}`}
        >
          {feedback}
        </p>
      )}

      {!aiReady && (
        <p className="text-zinc-100 text-xl">Initializing Ai. Please Wait😊</p>
      )}
    </div>
  );
}

export default App;
