import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { GoogleGenAI, createUserContent, createPartFromUri} from '@google/genai';
import dotenv from 'dotenv';
// SESSION 5 - import path/url package
import path from 'node:path'
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


dotenv.config(); //load file .env
//console.log(process.env.GEMINI_API_KEY, "Ini adalah API Key Google Gemini")

//inisialisasi express.js
const app = express();

//tambah middleware -> .use()
app.use(express.json());

app.use(cors());
//session5: inisialiasi static directory(rootdirectory, option)
app.use(express.static(
 // __dirname + '/public')
 path.join(__dirname, 'static') //root directory
 //akan set route '/' sbg static directory dgn
 //folder static sbg directory tujuan, tp ketika ada route handler yg di set dibawahnya
 // router handler tersebut akan diutamakan
));


const genAi = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// const result = await genAi.models.generateContent({
//     model: 'gemini-2.5-flash',
//     contents: "Hi"
// })
//console.log(result.text);

const upload = multer({dest : 'uploads/'});

const PORT = 3000;

app.post('/generate-text', express.json(), async (req, res) => {
  const { prompt } = req.body;  //object destructuring

  //guard clause
    if (!prompt || typeof prompt !== 'string') {
        return res.status(400).json({ 
            success: false,
            message: 'Prompt harus berupa string',
            data :null });
    } 

    try{
        const aiResponse = await genAi.models.generateContent({
           model: 'gemini-2.5-flash',
            contents: [
                {text: prompt,}
                ],
            config:{
                systemInstructions: 'It should be answered in English',
            }
        });

            res.status(200).json({
            success: true,
            message: 'Berhasil dijawab sama Gemini nih!',
            data: aiResponse.text
            })
    }
    catch(e){
          console.log(e);
        res.status(500).json({
            success: false,
            message: e,
          
        });

    }
});

//upload.single(formDataYangDicari:string)
//contoh:upload.single('file) -> yang dicari formdata bernama file
app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const {prompt ="Describe this uploaded image"} = req.body;
  try{
        //baca file gambar
            const image = await genAi.files.upload({
                file: req.file.path,
                config:{
                    mimeType: req.file.mimetype
                }
            });
            // console.log(image);

            //2. Sertakan dalam prompt
            const result = await genAi.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [
                            createUserContent([
                                prompt,
                                createPartFromUri(image.uri, image.mimeType),
                            ]),
                        ],
            })

            res.json({output : result.text});
  }
  catch(e){
    console.error("Error generating content: ",e)
    res.status(500).json({error: e.message})
  }
   
})

// fitur chat
// endpoint: POST /api/chat
app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;

  try {
    // satpam #1: Cek conversation apakah berupa array atau tidak
    //            dengan Array.isArray().
    if (!Array.isArray(conversation)) {
      throw new Error("Conversation harus berupa array!");
    }

    // satpam #2: Cek setiap pesan dalam conversation, apakah valid atau tidak
    let messageIsValid = true;

    if (conversation.length === 0) {
      throw new Error("Conversation tidak boleh kosong!");
    }

    conversation.forEach((message) => {
      // bisa tambah satu kondisi lagi untuk cek variable messageIsValid
      // di sini

      // Kondisi #1 -- message harus berupa object dan bukan `null`
      if (!message || typeof message !== "object") {
        messageIsValid = false;
        return;
      }

      const keys = Object.keys(message);
      const objectHasValidKeys = keys.every((key) =>
        ["text", "role"].includes(key),
      );

      // looping kondisi di dalam array
      // .every() --> &&-nya si if --> 1 false, semuanya false
      // .some()  --> ||-nya si if --> 1 true, semuanya menjadi true

      // Kondisi #2 -- message harus punya struktur yang valid
      if (keys.length !== 2 || !objectHasValidKeys) {
        messageIsValid = false;
        return;
      }

      const { text, role } = message;

      // Kondisi 3A -- role harus valid
      if (!["model", "user"].includes(role)) {
        messageIsValid = false;
        return;
      }

      // Kondisi 3B -- text harus valid
      if (!text || typeof text !== "string") {
        messageIsValid = false;
        return;
      }
    });

    if (!messageIsValid) {
      throw new Error("Message harus valid!");
    }

    // proses dagingnya

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const aiResponse = await genAi.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: "Harus membalas dengan bahasa Sunda.",
      },
    });

    res.status(200).json({
      success: true,
      message: "Berhasil dibalas oleh Google Gemini!",
      data: aiResponse.text,
    });
  } catch (e) {
    res.status(500).json({
      success: false,
      message: e.message,
      data: null,
    });
  }
});

app.listen(PORT, () => {
    console.log('I LOVE YOU' + PORT);
});


