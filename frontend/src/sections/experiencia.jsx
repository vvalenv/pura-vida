import { Card4 } from '../components/articles'
import surf from '../assets/services/surf.webp'
import yoga from '../assets/services/yoga.webp'
import cabalgata from '../assets/services/cabalgata.webp'
import parapente from '../assets/services/parapente.webp'
import bici from '../assets/services/bici.webp'
import '../styles/main-experiencia.css'
export const Experiencia = () => {
    return (
        <main className="main-experiences">
            <section className="experience-section1">
                <h1 className="hero-title">Tu cuerpo en movimiento, <span>Tu mente en calma</span></h1>
            </section>
            <section className='experience-section2'>
                <div className="content-experience-section2">
                    <Card4 title="Clases de surf" img={surf} 
                    tags={["Duracion: 2 horas", "Nivel principiante a avanzado", "Incluye equipamiento"]}
                    label="Sumar a mi reserva"
                    link="https://reservasimple.com/puravidasurfspot" />
                    <Card4 title="Yoga" img={yoga} 
                    tags={["Duracion: 1 hora", "Incluye equipamiento"]}
                    label="Sumar a mi reserva"
                    link="https://wa.me/5491159816972?text=Hola! Quiero consultar por las clases de yoga en Playa Pura Vida" />
                    <Card4 title="Cabalgata" img={cabalgata} 
                    tags={["Duracion: 2 horas", "Nivel principiante a avanzado", "Incluye equipamiento"]}
                    label="Sumar a mi reserva"
                    link="https://wa.me/5492235281095?text=Hola! Quiero consultar por las cabalgatas en Playa Pura Vida" />
                    <Card4 title="Bicicletas" img={bici} 
                    tags={["Duracion: 2 horas"]}
                    label="Sumar a mi reserva"
                    link="https://wa.me/5492235281095?text=Hola! Quiero consultar por el alquiler de bicis en Playa Pura Vida" />
                    <Card4 title="Parapente" img={parapente} 
                    tags={["Duracion: 2 horas", "Nivel principiante a avanzado", "Incluye equipamiento"]}
                    label="Sumar a mi reserva" 
                    link="https://wa.me/5492235281095?text=Hola! Quiero consultar por el alquiler de parapentes en Playa Pura Vida" />
                </div>
            </section>
            <section className='experience-section3'>
                <p>Despues de la aventura, te esperamos <span>en casa para compartir la anecdota</span></p>
            </section>
        </main>
    )
} 