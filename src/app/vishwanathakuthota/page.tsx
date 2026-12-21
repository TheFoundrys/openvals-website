import { ArrowRight, ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FounderLinks from "@/components/FounderLinks";
import styles from "./founder.module.css";

const BOOKS = [
  {
    title: "The Shadows Of Deception",
    subtitle: "Unveiling Cyber Realms",
    cover: "/books/the-shadows-of-deception.webp",
    link: "https://www.amazon.in/Shadows-Deception-Unveiling-Cyber-Realms-ebook/dp/B0CJ9M698Y"
  },
  {
    title: "The Fabric of Law",
    subtitle: "Understanding Jurisprudence and Legal Principles",
    cover: "/books/the-fabric-of-law.webp",
    link: "https://www.amazon.in/Fabric-Law-Understanding-Jurisprudence-Principles-ebook/dp/B0D1JQ76YG"
  }
];

const PUBLICATIONS = [
  {
    title: "MentalLLM: A Transformer-Based Large Language Model Framework for Depression Detection.",
    subtitle: "Document ID: 11525902",
    link: "https://ieeexplore.ieee.org/document/11525902/"
  },
  {
    title: "Microplastics Detection Using Deep Learning Ensemble with Vision Language Models.",
    subtitle: "Document ID: 11525939",
    link: "https://ieeexplore.ieee.org/document/11525939"
  },
  {
    title: "A Multi-Agent Quantum Chain of Thought Reasoning and Accuracy Accelerators Framework.",
    subtitle: "Document ID: 11525967",
    link: "https://ieeexplore.ieee.org/document/11525967"
  },
  {
    title: "Vulnerability Detection and Monitoring Using LLM",
    subtitle: "Document ID: 10456393",
    link: "https://ieeexplore.ieee.org/document/10456393/ "
  },
  {
    title: "A Multi-Agent Garage Service Search and Recommendation with Hybrid MLs and LLMs",
    subtitle: "Document ID: 10940937",
    link: "https://ieeexplore.ieee.org/document/10940937"
  },
  {
    title: "Hybrid Q-Learning with VLMs Reasoning Features.",
    subtitle: "Document ID: 11040757",
    link: "https://ieeexplore.ieee.org/document/11040757"
  },
  {
    title: "Comparative Analysis of Diverse Architectures for Accurate Blood Cancer Cell Classification.",
    subtitle: "Document ID: 10497341",
    link: "https://ieeexplore.ieee.org/document/10497341"
  },
  {
    title: "RAG-Enhanced Multi-Model Ensemble for Automated Vulnerability Detection Using SLMs.",
    subtitle: "Document ID: 11429262",
    link: "https://ieeexplore.ieee.org/document/11429262"
  },
  {
    title: "Multi-Agent Phishing Detection And Deletion via Small VLM and LLM Reasoning.",
    subtitle: "Document ID: 11429303",
    link: "https://ieeexplore.ieee.org/document/11429303"
  },
  {
    title: "Quantum-Enhanced Tax Revenue via A-Challan: ML, LLMs, and QML Approaches.",
    subtitle: "Document ID: 11526131",
    link: "https://ieeexplore.ieee.org/document/11526131"
  },
  {
    title: "Pose Detection: Integrating Machine Learning with Large Vision Models.",
    subtitle: "Document ID: 11211028",
    link: "https://ieeexplore.ieee.org/document/11211028"
  },
  {
    title: "Financial Voucher Analysis with LVMs and Financial LLMs.",
    subtitle: "Document ID: 11118347",
    link: "https://ieeexplore.ieee.org/document/11118347"
  },
  {
    title: "Hybrid ML-SLM RAG System for Large Technical PDFs .",
    subtitle: "Document ID: 11118759",
    link: "https://ieeexplore.ieee.org/document/11118759"
  },
  {
    title: "Multi-Vision LVMs Model Ensemble for Gold Jewelry Authenticity Verification.",
    subtitle: "Document ID: 11118918",
    link: "https://ieeexplore.ieee.org/document/11118918"
  }
];

type RecognitionItem = {
  logo?: string;
  logoText?: string;
  /** The logo file has wide empty edges */
  padded?: boolean;
  /** The logo file has a black background */
  black?: boolean;
  title: string;
  desc: string;
  link: string;
};

const RECOGNITION: RecognitionItem[] = [
  {
    logo: "/logos/tradeflock.webp",
    title: "TradeFlock",
    desc: "Best Startup CEOs - 2024",
    link: "https://tradeflock.com/best-startup-ceos-2024-vishwanath-akuthota/"
  },
  {
    logo: "/logos/cconnects.webp",
    padded: true,
    title: "The CConnects",
    desc: "Redefining AI with AI-360 Framework",
    link: "https://thecconnects.com/redefining-ai-with-ai-360-vishwanath-and-the-legacy-of-dr-pinnacle/"
  },
  {
    logo: "/logos/ehealth-300-98.png",
    title: "Elets Healthcare",
    desc: "Healthcare Innovation Excellence Award",
    link: "https://ehealth.eletsonline.com/2024/06/13th-elets-healthcare-innovation-awards-ceremony-honoured-exemplary-contributions-towards-advancing-healthcare-innovation/"
  },
  {
    logo: "/logos/pride-india-awards.png",
    title: "Pride India Awards",
    desc: "Excellence in AI & Deep Tech Innovation",
    link: "https://www.instagram.com/p/DKiuoYBMeWA/"
  },
  {
    logoText: "Forbes",
    title: "Forbes",
    desc: "Featured recognition",
    link: "https://www.instagram.com/reel/DPwXAtvAa64"
  },
  {
    logo: "/logos/blindwink.png",
    padded: true,
    black: true,
    title: "Blindwink",
    desc: "Research, Branding, Media & PR recognition",
    link: "/vishwanathakuthota/blindwink"
  }
];

const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };

export default function VishwanathAkuthota() {
  return (
    <>
      <Header />

      <main className={styles.page}>
        <section className={styles.hero}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://thefoundrys.com/images/vishwa-new.jpg"
            alt="Vishwanath Akuthota - Founder"
            fetchPriority="high"
            className={styles.photo}
          />
          <div>
            <h1 className={styles.name}>Vishwanath Akuthota</h1>
            <p className={styles.role}>Founder</p>
            <p className={styles.bio}>
              Vishwanath Akuthota is a distinguished deep-tech entrepreneur and AI architect with over 1.5 decades of
              experience in Artificial Intelligence, Machine Learning, and Generative AI. He has been at the forefront
              of building world-class AI products and Large Language Model (LLM) applications.
            </p>
            <p className={styles.bio}>
              His work is characterized by a mission to develop responsible and trustworthy AI systems that align with
              ethical principles and industry standards.
            </p>
            <FounderLinks />
          </div>
        </section>

        <blockquote className={styles.quote}>
          &quot;Creating valuable products requires an engineering mindset combined with the precision of a
          mathematician. Our mission is to build responsible, ethical, and trustworthy AI that empowers
          humanity.&quot;
        </blockquote>

        <section className={styles.section}>
          <h2 className={styles.heading}>Authored Books</h2>
          <div className={styles.books}>
            {BOOKS.map((book) => (
              <a key={book.link} href={book.link} {...NEW_TAB} className={styles.book}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={book.cover} alt="" loading="lazy" />
                <div>
                  <h3>{book.title}</h3>
                  <p>{book.subtitle}</p>
                  <span className={styles.more}>
                    View on Amazon <ExternalLink size={14} aria-hidden="true" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.heading}>IEEE Publication & Research</h2>
          <ul className={styles.papers}>
            {PUBLICATIONS.map((paper) => (
              <li key={paper.link}>
                <a href={paper.link} {...NEW_TAB} className={styles.paper}>
                  <h3>{paper.title}</h3>
                  <p>{paper.subtitle}</p>
                  <span className={styles.more}>
                    View on IEEE Xplore <ExternalLink size={14} aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <div className={styles.headingRow}>
            <h2 className={styles.heading}>Media & Recognition</h2>
            <span>As seen in</span>
          </div>
          <div className={styles.features}>
            {RECOGNITION.map((item) => {
              const external = item.link.startsWith("http");
              const Icon = external ? ExternalLink : ArrowRight;
              return (
                <a key={item.title} href={item.link} {...(external ? NEW_TAB : {})} className={styles.feature}>
                  <div className={`${styles.logo} ${item.black ? styles.black : ""}`}>
                    {item.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.logo}
                        alt={item.title}
                        loading="lazy"
                        className={item.padded ? styles.padded : undefined}
                      />
                    ) : (
                      <div className={styles.wordmark}>{item.logoText}</div>
                    )}
                    <div className={styles.tag}>Feature</div>
                  </div>
                  <div className={styles.featureText}>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                    <span className={styles.more}>
                      View Official Press Release <Icon size={14} aria-hidden="true" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
