import Videojuego from "../models/modelVideojuego.js";
import Plataforma from "../models/modelPlataforma.js"; 
import fs from 'fs';
import path from 'path';

export async function nuevoJuego({titulo, ano, genero, plataforma, foto = null}) {
  const videojuego = new Videojuego({ titulo, ano, genero, plataforma, foto, disponible: true });
  console.log("------------");
  console.log(videojuego); 
  console.log("------------");

  try {
    const respuestaMongo = await videojuego.save();
    return respuestaMongo;
  } catch (error) {
    console.error("❌ Error al guardar videojuego:", error);
    throw error;
  }
}


export async function mostrarJuegos(onlyAvailable = true){
  const query = onlyAvailable ? { disponible: true } : {};
  const juegosBD = await Videojuego.find(query).populate('plataforma');
  return juegosBD;
}

export async function buscarJuegoPorId(id){
  const juegoBD = await Videojuego.findById(id).populate('plataforma');
  return juegoBD;
}

export async function editarJuego({id, titulo, ano, genero, plataforma, foto, borrarFoto}){
  const videojuego = await Videojuego.findById(id);
  if (!videojuego) return null;

  // borrar foto si se solicitó
  if (borrarFoto) {
    if (videojuego.foto) {
      const rutaAntigua = path.join(process.cwd(), 'public', 'uploads', videojuego.foto);
      if (fs.existsSync(rutaAntigua)) fs.unlinkSync(rutaAntigua);
    }
    videojuego.foto = null;
  }

  // reemplazar foto nueva
  if (foto) {
    if (videojuego.foto) {
      const rutaAntigua = path.join(process.cwd(), 'public', 'uploads', videojuego.foto);
      if (fs.existsSync(rutaAntigua)) fs.unlinkSync(rutaAntigua);
    }
    videojuego.foto = foto;
  }

  videojuego.titulo = titulo;
  videojuego.ano = ano;
  videojuego.genero = genero;
  videojuego.plataforma = plataforma;

  const respuestaMongo = await videojuego.save();
  return respuestaMongo;
}

export async function borrarJuego(id){
  // Soft delete: marcar como no disponible
  const respuestaMongo = await Videojuego.findByIdAndUpdate(id, { disponible: false });
  return respuestaMongo;
}

export async function buscarJuego(filters){
  // filters: { titulo, genero, plataforma, ano }
  const query = {};
  if (!filters) filters = {};
  if (filters.titulo) query.titulo = new RegExp(filters.titulo, 'i');
  if (filters.genero) query.genero = new RegExp(filters.genero, 'i');
  if (filters.plataforma) query.plataforma = filters.plataforma; // expect id
  if (filters.ano) query.ano = Number(filters.ano);
  // por defecto solo disponibles
  if (filters.onlyAvailable === undefined) query.disponible = true;

  const juegosBD = await Videojuego.find(query).populate('plataforma');
  return juegosBD;
}

export async function mostrarNoDisponibles(){
  const juegosBD = await Videojuego.find({ disponible: false }).populate('plataforma');
  return juegosBD;
}


export async function nuevaPlataforma({nombre}) {
  const plataforma = new Plataforma({ nombre });
  try {
    const respuestaMongo = await plataforma.save();
    return respuestaMongo;
  } catch (error) {
    console.error("❌ Error al guardar plataforma:", error);
    throw error;
  }
}

export async function mostrarPlataformas(){
  const plataformasBD = await Plataforma.find();
  return plataformasBD;
}