import '../styles/main-hospedaje.css'
import { Card2 } from '../components/articles'
import casasPrivadas from '../assets/services/casasp.webp';
import hotelPlaya from '../assets/services/hotelp.webp';
import caravana from '../assets/services/caravana.webp';
export const Hospedaje = () => {
    return (
        <main className="main-hospedaje">
            <section className="hero-section1 port-img-hosp">
                <div className="hero-content">
                    <h1 className="hero-title">Elegí tu forma de vivir pura vida</h1>
                    <p>Acá cada día se hace a otro ritmo: mar cerca, comida hecha en casa y gente que llega para sentirse parte.</p>
                </div>
            </section>
            <section className='hosp-section2'>
                <Card2 title="Casas privadas"
                img={casasPrivadas}
                desc="Mesa larga, producto local y recetas caseras para compartir sin mirar la hora. De mañana a noche, el bar acompaña el plan. En esta sección se puede consultar por la torre del mar y por la casa raiz, cada una con sus fotos y su descripción."
                btnText="Ver casas y disponibilidad"
                just="left"
                style2="olive"
                link="/hospedajes/casas"
                />
                <Card2 title="Hostel"
                img={hotelPlaya}
                desc="Mesa larga, producto local y recetas caseras para compartir sin mirar la hora. De mañana a noche, el bar acompaña el plan. El hotel está abierto todo el año, con habitaciones privadas y compartidas."
                btnText="Ver habitaciones disponibles"
                style2="olive"
                link="/hospedajes/hostel"
                disabled
                />
                <Card2 title="Caravana"
                img={caravana}
                desc="Mesa larga, producto local y recetas caseras para compartir sin mirar la hora. De mañana a noche, el bar acompaña el plan."
                btnText="Ver disponibilidad"
                just="left"
                style2="olive"
                link="/hospedajes/caravana" 
                disabled
                />
            </section>
        </main>
    )
}