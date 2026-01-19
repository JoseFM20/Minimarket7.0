import { supabase } from '../config/supabase';
import * as FileSystem from 'expo-file-system/legacy';

export const uploadProductImage = async (uri: string, userId: string): Promise<string> => {
  try {
    if (!userId) {
      throw new Error('Usuario no identificado');
    }

    const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Leer el archivo como base64 usando el valor literal 'base64'
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64' as any,
    });

    // Convertir base64 a ArrayBuffer manualmente
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    // Subir a Supabase Storage
    const { error } = await supabase.storage
      .from('MiniMarket')
      .upload(fileName, bytes, {
        contentType: `image/${fileExt}`,
        upsert: true,
      });

    if (error) {
      console.error('Error de storage:', error);
      throw error;
    }

    // Obtener URL pública
    const { data } = supabase.storage
      .from('MiniMarket')
      .getPublicUrl(fileName);

    if (!data || !data.publicUrl) {
      throw new Error('No se pudo obtener la URL pública');
    }

    return data.publicUrl;
  } catch (err) {
    console.error('Error uploading image:', err);
    throw err;
  }
};

export const deleteProductImage = async (imageUrl: string): Promise<void> => {
  try {
    if (!imageUrl) {
      return;
    }

    // Extraer el path del archivo de la URL pública
    // URL puede ser:
    // https://nbgxgzwaesdwvsgbasux.supabase.co/storage/v1/object/public/MiniMarket/userid/timestamp.jpg
    // O simplemente: userid/timestamp.jpg
    
    let filePath = '';
    
    if (imageUrl.includes('/storage/v1/object/public/MiniMarket/')) {
      const urlParts = imageUrl.split('/storage/v1/object/public/MiniMarket/');
      filePath = urlParts[1]; // userid/timestamp.jpg
    } else if (imageUrl.includes('MiniMarket/')) {
      const urlParts = imageUrl.split('MiniMarket/');
      filePath = urlParts[1]; // userid/timestamp.jpg
    } else {
      console.warn('No se pudo extraer el path de la imagen:', imageUrl);
      return;
    }

    console.log('Eliminando archivo:', filePath);

    // Eliminar de Supabase Storage
    const { error } = await supabase.storage
      .from('MiniMarket')
      .remove([filePath]);

    if (error) {
      console.error('Error al eliminar imagen:', error);
    } else {
      console.log('Imagen eliminada correctamente:', filePath);
    }
  } catch (err) {
    console.error('Error deleting image:', err);
  }
};
