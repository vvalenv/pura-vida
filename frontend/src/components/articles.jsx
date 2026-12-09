import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Keyboard } from "swiper/modules";
import swiper1 from "../assets/services/barra.webp";
import swiper2 from "../assets/services/desayuno.webp";
import swiper3 from "../assets/services/bar.webp";
import '../styles/components.css'
import "swiper/css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp } from "@fortawesome/free-solid-svg-icons";
import { useNotice } from '../context/NoticeContext';

export const ArticleHome = ({title,desc1,desc2,img1,img2,img3,btnText,link}) => {
    return (
        <article className="article-home">
            <div className="article-home-text">
                <h2 className="article-home-title">{title}</h2>
                <p className="article-home-desc">{desc1}</p>
                <p className="article-home-desc">{desc2}</p>
                <Link to={link}>
                    <button className="article-home-btn">
                        {btnText}
                    </button>
                </Link>
            </div>
            <div className="article-home-images">
                <img src={img1} alt={title} />
                <img src={img2} alt={title} />
                <img src={img3} alt={title} />
            </div>
        </article>
    )
}
export const Card1 = ({title,img,desc,btnText,just,link}) => {
    return (
        <article className={`card1 ${just === 'left' ? 'card1-left' : 'card1-right'} ${img}`}>
            <div className="card1-content">
                <h3 className="card1-title">{title}</h3>
                <p className="card1-desc">{desc}</p>
                <Link to={link}>
                    <button className="btn btn-blue btn-animated btn-card1">
                        <span className="btn-text">{btnText}</span>
                    </button>
                </Link>
            </div>
        </article>
    )
}
export const Card2 = ({title,img,desc,btnText,just,style2,link,disabled = false}) => {
    const { show } = useNotice();
     const btnClass = `btn btn-animated btn-card2 ${style2 === 'olive' ? 'btn-olive' : 'btn-blue'}`;
    return (
        <article className={`card2 ${just === 'left' ? 'card2-left':'card2-right'}`}>
            <img src={img} alt={title} className="card2-img" loading="lazy"/>
            <div className="card2-content">
                <h3 className="card2-title">{title}</h3>
                <p className="card2-desc">{desc}</p>
                {disabled ? (
                    <button type="button" className={btnClass} onClick={show}>
                        <span className="btn-text">{btnText}</span>
                    </button>
                ) : (
                    <Link className={btnClass} to={link}>
                        <span className="btn-text">{btnText}</span>
                    </Link>
                )}
            </div>
        </article>
    )
}

export const Card3 = ({title,img,link}) => {
    return (
        <article className="card3">
            <Link to={link}>
                <img src={img} alt={title} className="card3-img" loading="lazy"/>
                <h4 className="card3-title">{title}</h4>
            </Link>
        </article>
    )
}

export const Card4 = ({title, img, tags = [], label, link}) => {
    return (
        <article className="card4">
            <header className="header-card4">
                <h3>{title}</h3>
            </header>
            <div className="content-card4">
                <img src={img} alt={title} className="img-card4" loading="lazy" />
                <ul className="ul-tags-card4">
                    {tags.map((tag) => (
                        <li key={tag} className="li-tags-card4">{tag}</li>
                    ))}
                </ul>
            </div>
            <a href={link} type="button" className="button-card4">{label}</a>
        </article>
    )
}
export const Carousel = () => {
    const imagenesSwiper = [
        { src: swiper1, alt: "Bebidas" },
        { src: swiper2, alt: "Desayuno" },
        { src: swiper3, alt: "Bar" },
    ];
    const slides = [...imagenesSwiper, ...imagenesSwiper];
    return (
        <Swiper
            className="galeria__swiper"
            modules={[Autoplay, Keyboard]}
            loop={true}
            centeredSlides={true}
            slidesPerView="auto"
            spaceBetween={32}
            speed={1000}
            grabCursor={true}
            keyboard={{ enabled: true }}
            autoplay={{
            delay: 1000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
            }}
        >
        {slides.map((img, i) => (
          <SwiperSlide key={i} className="galeria__slide">
            <img src={img.src} alt={img.alt} draggable={false} />
          </SwiperSlide>
        ))}
      </Swiper>
    )
}

/*Componentes colapsados*/

export const Acordion = ({ title, content }) => {
  return (
    <details className="accordion">
      <summary className="accordion-summary">
        <span className='accordion-title'>{title}</span>
        <span><FontAwesomeIcon icon={faAngleUp} className='arrow' /></span>
      </summary>
      <div className="accordion-wrapper">
        <div className="accordion-content">
          <p className='accordion-p'>{content}</p>
        </div>
      </div>
    </details>
  );
};