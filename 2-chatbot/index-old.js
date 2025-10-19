import express from 'express';
import cors from 'cors';
import multer from 'multer';
import {GoogleGenAI } from '@google/genai';
import 'dotenv/config'; //biar bisa akses .env
import { config } from 'dotenv';

// inisialisasi aplikasi
//
// deklarasi variable di JavaScript
// [cons|let][namaVariable] = [value]
// [var] --> nggak boleh dipake lagi (fungsinya sudah digantikan oleh cons/let di ES2015)
// [var] --> global declaration (var namaOrang)
//
// [const] --> 1x declare, nggak bisa diubah-ubah lagi
// [let]   --> 1x declare, tapi bisa diubah-ubah (re-assignment)
//
// tipe data: number, string, boolean (true/false), undefined
// special: null (tipe-nya object, tapi nilainya falsy)

const app = express();

const upload = multer(); // akan digunakan dlm recording

const ai = new GoogleGenAI({});//instatntiation menjaid obj instance (OOP)

//inisialisi middleware
app.use(cors());
app.use(express.json());//body parser

// secara penulisannya
// function biasa --> function namaFunction(){}
// [*] arrow function --> [const namaFunction=]() => {}
//synchronous : () -> {}
//[*]asynchronous : async() -> {}
app.get('/', (req, res) => {
  res.send('Hello World!');
});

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
        const aiResponse = await ai.models.generateContent({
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

app.listen(3000,() =>{
    console.log('Server berjalan di http://localhost:3000');
})