import { useState } from 'react'
import '../styles/main-surf.css'
import profile from '../assets/icons/profile.png';
const PERIODS = [
    { id: 'manana', label: 'Mañana' },
    { id: 'tarde', label: 'Tarde' },
]
// Los horarios de la tarde son de ejemplo: reemplazalos por los reales.
const SLOTS = {
    manana: [
        { id: 'm1', time: '08:00 - 10:00', note: 'Mar más calmo - ideal para principiantes' },
        { id: 'm2', time: '10:30 - 12:30', note: 'Mar más calmo - ideal para principiantes' },
    ],
    tarde: [
        { id: 't1', time: '15:00 - 17:00', note: 'Mar con más energía - ideal para intermedios' },
        { id: 't2', time: '17:30 - 19:30', note: 'Luz dorada - ideal para todos los niveles' },
    ],
}
export const SurfMain = () => {
    const [period, setPeriod] = useState('manana')
    const [selectedSlot, setSelectedSlot] = useState(null)
    return (
        <main className="surf-main">
            <section className="surf-section1">
                <h1>Clases <span>de surf</span></h1>
            </section>
            <section className="surf-section2">
                <div className="hero-content">
                    <div className="content-surf-section2">
                        <div className="content-surf-section2-equipo">
                            <p className="p-top-section2-gast">Conoce a</p>
                            <h2 className="title-surf">Tu equipo</h2>
                            <div className="content-profes-surf">
                                <div className="profes-surf">
                                    <img src={profile} alt="Profe 1" className="profes-surf-img"/>
                                    <div className="profes-surf-text">
                                        <h3 className="card2-title">Profe 1</h3>
                                        <h4 className="p-top-section2-gast">Instructor principal</h4>
                                        <p className="desc-profe-surf">Surfer competitivo desde los 14 años. Campeón provincial en 2019. Especialista en técnicas de paddling y posición.</p>
                                        <ul>
                                            <li>8 años de experiencia</li>
                                            <li>ISA certified level 2</li>
                                        </ul>
                                    </div>
                                </div>
                                <div className="profes-surf">
                                    <img src={profile} alt="Profe 2" className="profes-surf-img"/>
                                    <div className="profes-surf-text">
                                        <h3 className="card2-title">Profe 2</h3>
                                        <h4 className="p-top-section2-gast">Co-instructor</h4>
                                        <p className="desc-profe-surf">Apasionada del surf femenino y la conexión con el océano. Formada en Gold Coast, Australia.</p>
                                        <ul>
                                            <li>5 años de experiencia</li>
                                            <li>ISA certified level 1</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="content-surf-section2-desc">
                            <div className="content-surf-section2-desc-text">
                                <h2 className="title-surf">El mar como <span>tu profesor</span></h2>
                                <p>Cada clase empieza en la orilla: calentamiento, lectura del oleaje y técnica de paddling. Después, en el agua, un análisis en video para reforzar lo aprendido. Sin importar si nunca te subiste a una tabla, nuestros instructores te guían paso a paso hasta que sientas tu primera ola.</p>
                                <p>El entorno importa tanto como la técnica. Surfeás frente a los acantilados de Playa Norte, con olas que los locales consideran un lugar de memoria y que son perfectas para aprender. Es una experiencia que no se olvida.</p>
                            </div>
                            <div className="content-surf-section2-desc-list">
                                <h2 className="title-surf">Todo listo <span>para vos</span></h2>
                                <ul>
                                    <li className="li-percha"><span><strong>Tabla y trajes incluidos</strong></span>
                                        <p>Equipamiento de primer nivel, en todos los talles</p>
                                    </li>
                                    <li className="li-reloj"><span><strong>Tabla y trajes incluidos</strong></span>
                                        <p>Equipamiento de primer nivel, en todos los talles</p>
                                    </li>
                                    <li className="li-estrellas"><span><strong>Tabla y trajes incluidos</strong></span>
                                        <p>Equipamiento de primer nivel, en todos los talles</p>
                                    </li>
                                    <li className="li-grupo"><span><strong>Tabla y trajes incluidos</strong></span>
                                        <p>Equipamiento de primer nivel, en todos los talles</p>
                                    </li>
                                    <li className="li-marea"><span><strong>Tabla y trajes incluidos</strong></span>
                                        <p>Equipamiento de primer nivel, en todos los talles</p>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            <section className="surf-section3">
                <div className="content-surf-section3">
                    <p className="p-top-surf3">Horarios disponibles</p>
                    <h2 className="title-surf">Elegí tu turno</h2>
                    <div className="surf-tabs" role="tablist" aria-label="Momento del día">
                        {PERIODS.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                role="tab"
                                id={`tab-${id}`}
                                aria-selected={period === id}
                                aria-controls={`panel-${id}`}
                                className="surf-tab"
                                onClick={() => setPeriod(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div
                        className="surf-slots"
                        role="tabpanel"
                        id={`panel-${period}`}
                        aria-labelledby={`tab-${period}`}
                    >
                        {SLOTS[period].map((slot) => (
                            <a href="https://reservasimple.com/puravidasurfspot" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                key={slot.id}
                                className="surf-slot"
                                aria-pressed={selectedSlot === slot.id}
                            >                               
                                    <span className="surf-slot-time">{slot.time}</span>
                                    <span className="surf-slot-note">{slot.note}</span>
                            </a>
                        ))}
                    </div>
                    <p className="surf-note">Los horarios pueden variar según las condiciones del mar. Te notificaremos 24hs antes si hay cambios. Cancelación gratuita hasta 12 hs antes.</p>
                </div>
            </section>
        </main>
    )
}