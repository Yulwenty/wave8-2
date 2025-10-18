import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { GoogleGenAI, createUserContent, createPartFromUri} from '@google/genai';
import dotenv from 'dotenv';


dotenv.config(); //load file .env
//console.log(process.env.GEMINI_API_KEY, "Ini adalah API Key Google Gemini")

//inisialisasi express.js
const app = express();

//tambah middleware -> .use()
app.use(
    express.json()
);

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

app.listen(PORT, () => {
    console.log('I LOVE YOU' + PORT);
});


