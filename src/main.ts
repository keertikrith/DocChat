// /**
//  * @license
//  * Copyright 2025
//  * SPDX-License-Identifier: Apache-2.0
//  */

// import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";
// import * as marked from "marked";
// import * as pdfjsLib from "pdfjs-dist";
// import * as mammoth from "mammoth";

// // --- PDF.js Worker Setup ---
// pdfjsLib.GlobalWorkerOptions.workerSrc =
//   "https://esm.sh/pdfjs-dist@^4.4.171/build/pdf.worker.mjs";

// // --- DOM Elements ---
// const uploadContainer = document.getElementById("upload-container") as HTMLDivElement;
// const chatContainer = document.getElementById("chat-container") as HTMLDivElement;
// const fileUpload = document.getElementById("file-upload") as HTMLInputElement;
// const fileList = document.getElementById("file-list") as HTMLUListElement;
// const processButton = document.getElementById("process-button") as HTMLButtonElement;
// const chatHistory = document.getElementById("chat-history") as HTMLDivElement;
// const chatForm = document.getElementById("chat-form") as HTMLFormElement;
// const chatInput = document.getElementById("chat-input") as HTMLInputElement;

// // --- State Variables ---
// let files: File[] = [];
// let knowledgeBase = "";
// let chat: ChatSession | null = null;
// let isLoading = false;

// // --- Gemini Setup ---
// const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
// if (!apiKey) throw new Error("❌ Missing Gemini API key. Add it to your .env as VITE_GEMINI_API_KEY");

// const genAI = new GoogleGenerativeAI(apiKey);

// // --- UI Helper Functions ---
// function updateFileList() {
//   fileList.innerHTML = "";
//   files.forEach((f) => {
//     const li = document.createElement("li");
//     li.textContent = f.name;
//     fileList.appendChild(li);
//   });
//   processButton.disabled = files.length === 0;
// }

// function appendMessage(sender: "user" | "ai" | "loading", message: string): HTMLElement {
//   const el = document.createElement("div");
//   el.classList.add("message", sender);

//   if (sender === "loading") {
//     el.innerHTML = "<span>●</span><span>●</span><span>●</span>";
//     el.setAttribute("aria-label", "AI is thinking...");
//   } else {
//     el.innerHTML = message;
//   }

//   chatHistory.appendChild(el);
//   chatHistory.scrollTop = chatHistory.scrollHeight;
//   return el;
// }

// // --- File Parsing Logic ---
// async function extractTextFromFile(file: File): Promise<string> {
//   const reader = new FileReader();

//   return new Promise((resolve, reject) => {
//     reader.onload = async (event) => {
//       try {
//         const buffer = event.target?.result as ArrayBuffer;

//         // PDF
//         if (file.type === "application/pdf") {
//           const pdf = await pdfjsLib.getDocument(buffer).promise;
//           let text = "";
//           for (let i = 1; i <= pdf.numPages; i++) {
//             const page = await pdf.getPage(i);
//             const content = await page.getTextContent();
//             text += content.items.map((item: any) => item.str).join(" ");
//           }
//           resolve(text);
//         }

//         // DOCX
//         else if (file.name.endsWith(".docx")) {
//           const result = await mammoth.extractRawText({ arrayBuffer: buffer });
//           resolve(result.value);
//         }

//         // TXT or others
//         else {
//           resolve(new TextDecoder().decode(buffer));
//         }
//       } catch (e) {
//         reject(e);
//       }
//     };

//     reader.onerror = (err) => reject(err);
//     reader.readAsArrayBuffer(file);
//   });
// }

// // --- File Selection ---
// function handleFileSelect(e: Event) {
//   const input = e.target as HTMLInputElement;
//   if (input.files) {
//     files = Array.from(input.files);
//     updateFileList();
//   }
// }

// // --- Process Uploaded Files ---
// async function handleProcessFiles() {
//   if (files.length === 0) return;

//   isLoading = true;
//   processButton.disabled = true;
//   processButton.textContent = "Processing...";

//   try {
//     const texts = await Promise.all(files.map(extractTextFromFile));
//     knowledgeBase = texts.join("\n\n---\n\n");

//     const systemPrompt = `
// You are a friendly and helpful AI assistant.
// You must answer only using the provided document text below.
// If the answer is not found in the documents, respond with:
// "I cannot answer this question based on the provided documents."

// --- DOCUMENT CONTENT ---
// ${knowledgeBase}
//     `;

//     // ✅ Corrected chat initialization (no 'system' role)
//     const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
//     chat = model.startChat({
//       history: [
//         {
//           role: "user",
//           parts: [{ text: systemPrompt }],
//         },
//       ],
//     });

//     uploadContainer.classList.add("hidden");
//     chatContainer.classList.remove("hidden");
//     chatInput.focus();
//   } catch (err) {
//     console.error("❌ Error processing files:", err);
//     alert("Error processing files. Check the console for details.");
//   } finally {
//     isLoading = false;
//     processButton.disabled = false;
//     processButton.textContent = "Process Documents";
//   }
// }

// // --- Chat Messaging ---
// async function handleSendMessage(e: Event) {
//   e.preventDefault();
//   if (isLoading || !chat || !chatInput.value.trim()) return;

//   const userMsg = chatInput.value.trim();
//   appendMessage("user", userMsg);
//   chatInput.value = "";

//   const loader = appendMessage("loading", "");
//   isLoading = true;

//   try {
//     const result = await chat.sendMessage(userMsg);
//     const reply = result.response.text();
//     loader.remove();
//     appendMessage("ai", await marked.parse(reply));
//   } catch (err) {
//     console.error("❌ Chat error:", err);
//     loader.remove();
//     appendMessage("ai", "Sorry, something went wrong. Please try again.");
//   } finally {
//     isLoading = false;
//   }
// }

// // --- App Initialization ---
// function main() {
//   fileUpload.addEventListener("change", handleFileSelect);
//   processButton.addEventListener("click", handleProcessFiles);
//   chatForm.addEventListener("submit", handleSendMessage);
// }

// main();
/**
 * @license
 * Copyright 2025
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenerativeAI, ChatSession } from "@google/generative-ai";
import * as marked from "marked";
import * as pdfjsLib from "pdfjs-dist";
import * as mammoth from "mammoth";

// --- PDF.js Worker Setup ---
pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://esm.sh/pdfjs-dist@^4.4.171/build/pdf.worker.mjs";

// --- DOM Elements ---
const uploadContainer = document.getElementById(
  "upload-container"
) as HTMLDivElement;
const chatContainer = document.getElementById(
  "chat-container"
) as HTMLDivElement;
const fileUpload = document.getElementById("file-upload") as HTMLInputElement;
const fileList = document.getElementById("file-list") as HTMLUListElement;
const processButton = document.getElementById(
  "process-button"
) as HTMLButtonElement;
const chatHistory = document.getElementById("chat-history") as HTMLDivElement;
const chatForm = document.getElementById("chat-form") as HTMLFormElement;
const chatInput = document.getElementById("chat-input") as HTMLInputElement;

// --- State Variables ---
let files: File[] = [];
let knowledgeBase = "";
let chat: ChatSession | null = null;
let isLoading = false;

// --- Gemini Setup ---
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey)
  throw new Error(
    "❌ Missing Gemini API key. Add it to your .env as VITE_GEMINI_API_KEY"
  );

const genAI = new GoogleGenerativeAI(apiKey);

// --- UI Helper Functions ---
function updateFileList() {
  fileList.innerHTML = "";
  files.forEach((f) => {
    const li = document.createElement("li");
    li.textContent = f.name;
    fileList.appendChild(li);
  });
  processButton.disabled = files.length === 0;
}

function appendMessage(
  sender: "user" | "ai" | "loading",
  message: string
): HTMLElement {
  const el = document.createElement("div");
  el.classList.add("message", sender);

  if (sender === "loading") {
    el.innerHTML = "<span>●</span><span>●</span><span>●</span>";
    el.setAttribute("aria-label", "AI is thinking...");
  } else {
    const content = document.createElement("div");
    content.classList.add("message-content");

    if (sender === "ai") {
      // Use Promise.resolve to handle both string and Promise<string>
      Promise.resolve(marked.parse(message)).then((html) => {
        content.innerHTML = html;
      });
    } else {
      content.textContent = message;
    }

    el.appendChild(content);
  }

  chatHistory.appendChild(el);
  chatHistory.scrollTop = chatHistory.scrollHeight;
  return el;
}

// --- File Parsing Logic ---
async function extractTextFromFile(file: File): Promise<string> {
  const reader = new FileReader();

  return new Promise((resolve, reject) => {
    reader.onload = async (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;

        // PDF
        if (file.type === "application/pdf") {
          const pdf = await pdfjsLib.getDocument(buffer).promise;
          let text = "";
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            text += content.items.map((item: any) => item.str).join(" ");
          }
          resolve(text);
        }
        // DOCX
        else if (file.name.endsWith(".docx")) {
          const result = await mammoth.extractRawText({ arrayBuffer: buffer });
          resolve(result.value);
        }
        // TXT or others
        else {
          resolve(new TextDecoder().decode(buffer));
        }
      } catch (e) {
        reject(e);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

// --- File Selection ---
function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files) {
    files = Array.from(input.files);
    updateFileList();
  }
}

// --- Process Uploaded Files ---
async function handleProcessFiles() {
  if (files.length === 0) return;

  isLoading = true;
  processButton.disabled = true;
  processButton.textContent = "Processing...";

  try {
    const texts = await Promise.all(files.map(extractTextFromFile));
    knowledgeBase = texts.join("\n\n---\n\n");

    const systemPrompt = `
You are a friendly and helpful AI assistant.
You must answer only using the provided document text below.
If the answer is not found in the documents, take inference and answer accordingly.

--- DOCUMENT CONTENT ---
${knowledgeBase}
    `;

    // Use a valid Gemini chat model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: systemPrompt }],
        },
      ],
    });

    uploadContainer.classList.add("hidden");
    chatContainer.classList.remove("hidden");
    chatInput.focus();
  } catch (err) {
    console.error("❌ Error processing files:", err);
    alert("Error processing files. Check the console for details.");
  } finally {
    isLoading = false;
    processButton.disabled = false;
    processButton.textContent = "Process Documents";
  }
}

// --- Chat Messaging ---
async function handleSendMessage(e: Event) {
  e.preventDefault();
  if (isLoading || !chat || !chatInput.value.trim()) return;

  const userMsg = chatInput.value.trim();
  appendMessage("user", userMsg);
  chatInput.value = "";

  const loader = appendMessage("loading", "");
  isLoading = true;

  try {
    const result = await chat.sendMessage(userMsg);
    const reply = result.response.text();
    loader.remove();
    appendMessage("ai", reply);
  } catch (err) {
    console.error("❌ Chat error:", err);
    loader.remove();
    appendMessage("ai", "Sorry, something went wrong. Please try again.");
  } finally {
    isLoading = false;
  }
}

// --- App Initialization ---
function main() {
  fileUpload.addEventListener("change", handleFileSelect);
  processButton.addEventListener("click", handleProcessFiles);
  chatForm.addEventListener("submit", handleSendMessage);
}

main();
