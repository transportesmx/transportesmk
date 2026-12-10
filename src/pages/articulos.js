
import Head from 'next/head';
import Link from 'next/link';
import { getWeddingArticles } from '../../lib/soroArticles';

export default function ArticulosBodas({ articles, error }) {
  return (
    <>
      <Head>
        <title>Consejos e inspiración para bodas | Transportes MX</title>
        <meta
          name="description"
          content="Descubre consejos para organizar bodas en San Miguel de Allende, transporte de invitados, planificación y experiencias para bodas."
        />
        <meta
          name="robots"
          content="index, follow"
        />
        <link
          rel="canonical"
          href="https://www.transportesmx.org/bodas/articulos"
        />
      </Head>

      <main className="wedding-articles">
        <section className="articles-hero">
          <span className="eyebrow">TRANSPORTES MX · WEDDINGS</span>

          <h1>
            Inspiración y consejos
            <br />
            para bodas inolvidables
          </h1>

          <p>
            Ideas, recomendaciones y consejos para organizar
            una boda extraordinaria en San Miguel de Allende
            y sus alrededores.
          </p>

          <Link href="/bodas" className="back-link">
            Conoce nuestro servicio para bodas →
          </Link>
        </section>

        <section className="articles-content">
          <div className="section-heading">
            <span>WEDDING JOURNAL</span>
            <h2>Artículos y recomendaciones</h2>
            <p>
              Contenido actualizado con información útil
              para parejas y organizadores de bodas.
            </p>
          </div>

          {error ? (
            <div className="message">
              No fue posible cargar los artículos en este momento.
              Vuelve a intentarlo más tarde.
            </div>
          ) : articles.length === 0 ? (
            <div className="message">
              Estamos preparando nuevos artículos para esta sección.
            </div>
          ) : (
            <div className="articles-grid">
              {articles.map((article) => (
                <article
                  className="article-card"
                  key={article.id || article.slug}
                >
                  <a
                    href={article.url}
                    className="article-image"
                  >
                    {article.image ? (
                      <img
                        src={article.image}
                        alt={article.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="image-placeholder">
                        Transportes MX
                      </div>
                    )}
                  </a>

                  <div className="article-info">
                    <span className="article-date">
                      {article.date || 'Wedding Journal'}
                    </span>

                    <h3>
                      <a href={article.url}>
                        {article.title}
                      </a>
                    </h3>

                    <p>{article.excerpt}</p>

                    <a
                      href={article.url}
                      className="read-more"
                    >
                      Leer artículo →
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="articles-cta">
          <h2>¿Estás organizando una boda?</h2>
          <p>
            Nosotros nos encargamos del transporte de tus invitados
            para que disfruten cada momento.
          </p>
          <Link href="/bodas" className="cta-button">
            Más información
          </Link>
        </section>
      </main>

      <style jsx global>{`
        .wedding-articles {
          background: #fff;
          color: #292326;
          min-height: 100vh;
          font-family: Arial, sans-serif;
        }

        .articles-hero {
          background: linear-gradient(
            135deg,
            #281c23,
            #593d4c
          );
          color: white;
          text-align: center;
          padding: 105px 20px 90px;
        }

        .articles-hero .eyebrow {
          color: #e9b9cc;
          letter-spacing: 4px;
          font-size: 12px;
          font-weight: bold;
        }

        .articles-hero h1 {
          font-family: Georgia, serif;
          font-size: clamp(34px, 5vw, 58px);
          line-height: 1.15;
          margin: 25px auto;
        }

        .articles-hero p {
          max-width: 650px;
          margin: 0 auto 25px;
          color: #f0e8ed;
          line-height: 1.8;
          font-size: 16px;
        }

        .back-link {
          display: inline-block;
          color: #f0c4d6;
          text-decoration: none;
          margin-top: 12px;
        }

        .articles-content {
          max-width: 1200px;
          margin: auto;
          padding: 75px 25px;
        }

        .section-heading {
          text-align: center;
          margin-bottom: 45px;
        }

        .section-heading span {
          color: #b77994;
          letter-spacing: 3px;
          font-size: 11px;
          font-weight: bold;
        }

        .section-heading h2 {
          font-family: Georgia, serif;
          font-size: clamp(27px, 4vw, 39px);
          margin: 15px 0;
        }

        .section-heading p {
          color: #777;
          line-height: 1.7;
        }

        .articles-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 30px;
        }

        .article-card {
          background: #fff;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #eee6ea;
          box-shadow: 0 8px 25px rgba(0,0,0,.05);
          transition: transform .25s, box-shadow .25s;
        }

        .article-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 14px 32px rgba(0,0,0,.10);
        }

        .article-image {
          display: block;
          height: 235px;
          overflow: hidden;
          background: #f4eaf0;
        }

        .article-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .4s;
        }

        .article-card:hover .article-image img {
          transform: scale(1.04);
        }

        .image-placeholder {
          height: 100%;
          display: grid;
          place-items: center;
          color: #98647b;
          font-family: Georgia, serif;
        }

        .article-info {
          padding: 25px;
        }

        .article-date {
          color: #ad7891;
          font-size: 12px;
        }

        .article-info h3 {
          font-family: Georgia, serif;
          font-size: 21px;
          line-height: 1.4;
          margin: 13px 0;
        }

        .article-info h3 a {
          color: #30242b;
          text-decoration: none;
        }

        .article-info p {
          color: #777;
          font-size: 14px;
          line-height: 1.7;
        }

        .read-more {
          display: inline-block;
          margin-top: 15px;
          color: #a35e7c;
          font-size: 14px;
          font-weight: bold;
          text-decoration: none;
        }

        .articles-cta {
          background: #f8eef2;
          text-align: center;
          padding: 65px 20px;
        }

        .articles-cta h2 {
          font-family: Georgia, serif;
          font-size: 32px;
        }

        .articles-cta p {
          color: #6d6268;
          line-height: 1.7;
        }

        .cta-button {
          display: inline-block;
          margin-top: 20px;
          padding: 14px 30px;
          background: #9e607a;
          color: white;
          border-radius: 5px;
          text-decoration: none;
          font-weight: bold;
        }

        .message {
          text-align: center;
          padding: 45px 20px;
          color: #777;
        }

        @media(max-width: 850px) {
          .articles-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 550px) {
          .articles-grid {
            grid-template-columns: 1fr;
          }

          .articles-content {
            padding: 50px 18px;
          }

          .article-image {
            height: 230px;
          }

          .articles-hero {
            padding: 75px 20px;
          }
        }
      `}</style>
    </>
  );
}

export async function getServerSideProps() {
  try {
    const articles = await getWeddingArticles();

    return {
      props: {
        articles: JSON.parse(JSON.stringify(articles)),
        error: false,
      },
    };
  } catch (error) {
    console.error('Error cargando artículos de bodas:', error);

    return {
      props: {
        articles: [],
        error: true,
      },
    };
  }
}
