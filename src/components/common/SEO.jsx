import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, keywords, canonical }) => {
  return (
    <Helmet>
      <meta charSet="UTF-8" />
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content="index, follow" />
      {canonical && <link rel="canonical" href={canonical} />}
    </Helmet>
  );
};

export default SEO;
