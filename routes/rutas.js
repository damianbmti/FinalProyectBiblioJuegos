import { Router } from "express";

import { isLoggedIn, isAdministrador } from "../middleware/auth.js";
import {
  nuevoJuego, 
  mostrarJuegos, 
  buscarJuegoPorId, 
  editarJuego, 
  borrarJuego, 
  buscarJuego,
  nuevaPlataforma,   
  mostrarPlataformas,
  mostrarNoDisponibles
} from "../BD/juegoBD.js"; 

import multer from 'multer';
import path from 'path';
import { listarUsuarios, borrarUsuario, actualizarUsuario } from '../BD/usuarioBD.js';

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'public', 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });
const router = Router();

// RUTAS PÚBLICAS
router.get("/", function (req, res){
  res.render("home", { titulo: "Bienvenido" });
});

// --- RUTAS DE USUARIO NORMAL (y Admin) ---
router.get("/agregarJuego", isLoggedIn, isAdministrador, async (req, res) => {
  const plataformasBD = await mostrarPlataformas();
  res.render("agregarJuego", { plataformasBD });
});

router.post("/agregarJuego", isLoggedIn, isAdministrador, upload.single('foto'), async function(req, res){
  console.log("Datos recibidos:", req.body);
  const data = { ...req.body };
  if (req.file && req.file.filename) data.foto = req.file.filename;
  const respuestaMongo = await nuevoJuego(data);
  console.log(respuestaMongo);
  res.redirect("/mostrarJuegos");
})

router.get("/mostrarJuegos", isLoggedIn, async function(req,res){
  // Si se reciben filtros como query params se delega a buscarJuego
  const { titulo, genero, plataforma, ano } = req.query;
  if (titulo || genero || plataforma || ano) {
    const juegosBD = await buscarJuego({ titulo, genero, plataforma, ano, onlyAvailable: true });
    const plataformasBD = await mostrarPlataformas();
    return res.render("mostrarJuegos", {juegosBD, plataformasBD});
  }

  const juegosBD = await mostrarJuegos(true);
  const plataformasBD = await mostrarPlataformas();
  res.render("mostrarJuegos", {juegosBD, plataformasBD});
})

router.get("/editar/:id", isLoggedIn, isAdministrador, async function(req,res){
  const id = req.params.id;
  const juegoBD = await buscarJuegoPorId(id);
  const plataformasBD = await mostrarPlataformas(); 
  res.render("editarJuego",{juegoBD, plataformasBD}); 
})

router.post("/editarJuego", isLoggedIn, isAdministrador, upload.single('foto'), async function(req,res){
  const data = { ...req.body };
  if (req.file && req.file.filename) data.foto = req.file.filename;
  if (req.body.borrarFoto === 'on') data.borrarFoto = true;
  const respuestaMongo = await editarJuego(data);
  console.log(respuestaMongo);
  res.redirect("/mostrarJuegos");
})

router.get("/borrar/:id", isLoggedIn, isAdministrador, async function(req, res){
  const id = req.params.id;
  const respuestaMongo = await borrarJuego(id);
  res.redirect("/mostrarJuegos");
})

router.post("/buscarJuego", isLoggedIn, async function(req,res){
  const { titulo, genero, plataforma, ano } = req.body;
  const juegosBD = await buscarJuego({ titulo, genero, plataforma, ano, onlyAvailable: true });
  const plataformasBD = await mostrarPlataformas();
  res.render("mostrarJuegos", {juegosBD: juegosBD, plataformasBD}); 
})


// RUTAS DE SÓLO ADMINISTRADOR 
router.get("/plataformas", isLoggedIn, isAdministrador, async (req, res) => {
  const plataformasBD = await mostrarPlataformas();
  res.render("plataformas", { plataformasBD });
});

router.post("/plataformas", isLoggedIn, isAdministrador, async (req, res) => {
  await nuevaPlataforma(req.body);
  res.redirect("/plataformas");
});

// RUTA PARA ADMIN: ver juegos no disponibles
router.get('/noDisponibles', isLoggedIn, isAdministrador, async (req, res) => {
  const juegosBD = await mostrarNoDisponibles();
  res.render('noDisponibles', { juegosBD });
});

// ADMIN: ver y borrar usuarios
router.get('/usuarios', isLoggedIn, isAdministrador, async (req, res) => {
  const usuarios = await listarUsuarios();
  res.render('usuarios', { usuarios });
});

router.get('/usuarios/borrar/:id', isLoggedIn, isAdministrador, async (req, res) => {
  const id = req.params.id;
  await borrarUsuario(id);
  res.redirect('/usuarios');
});

// ADMIN: asignar rol a un usuario desde UI
router.post('/usuarios/rol/:id', isLoggedIn, isAdministrador, async (req, res) => {
  const id = req.params.id;
  const { rol } = req.body;
  const allowed = ['normal', 'administrador'];
  if (!allowed.includes(rol)) return res.redirect('/usuarios');

  // Evitar que un admin se degrade a sí mismo accidentalmente
  if (id.toString() === req.session.userId?.toString() && rol !== 'administrador') {
    console.log('Advertencia: intento de cambiar el propio rol del admin');
    return res.redirect('/usuarios');
  }

  await actualizarUsuario(id, { rol });
  res.redirect('/usuarios');
});


export default router;