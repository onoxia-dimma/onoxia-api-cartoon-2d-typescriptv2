import { Handler } from '@netlify/functions';
import multer from 'multer';
import path from 'path';
import { cartoonizeImage } from './cartoonizeImage'; // Função que aplica o modelo de cartoonização

// Configuração do multer para armazenar a imagem na memória
const storage = multer.memoryStorage();
const upload = multer({ storage });

export const handler: Handler = async (event, context) => {
  const formData = new URLSearchParams(event.body || ''); // Obter o corpo da requisição

  const imageBuffer = formData.get('image'); // Obtém a imagem da requisição (deve ser enviada como FormData)
  if (!imageBuffer) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'No image uploaded' }),
    };
  }

  try {
    // Processa a imagem usando o modelo de cartoonização
    const cartoonImagePath = await cartoonizeImage(imageBuffer);

    // Gerando a URL pública da imagem gerada (com o nome fixo "OnoxIA")
    const publicUrl = `https://${process.env.NETLIFY_SITE_URL}/output/OnoxIA_${Date.now()}.jpg`;
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Cartoonized image created',
        image_url: publicUrl, // URL da imagem transformada
      }),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Error processing image',
        error: error.message,
      }),
    };
  }
};
