"use client";

import { useScrollToTop } from "@/hooks/useScrollToTop";
import Link from "next/link";
import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { RichHeadline } from "@/components/cms/rich-text";
import { FOOTER_FALLBACK, type FooterContent } from "@/lib/cms/footer-content";
import footerStyles from "./footer.module.css";

const sitemapData = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "News", href: "/news" },
];

const aboutData = [
    { label: "About Selatox", href: "/about" },
    { label: "Our Business", href: "/our-business" },
    { label: "Ethics", href: "/ethics" },
];

const careerData = [
    { label: "Journey", href: "/journey" },
    { label: "Openings", href: "/openings" },
];

const legalData = [
    { label: "Privacy Policy", href: "/privacy", target: "_self" as const },
    { label: "Terms of Service", href: "/terms", target: "_self" as const },
    { label: "LinkedIn", href: "https://linkedin.com", target: "_blank" as const },
];

type FooterProps = {
    content?: FooterContent;
};

export const Footer = ({ content = FOOTER_FALLBACK }: FooterProps) => {
    const scrollToTop = useScrollToTop();
    const phoneHref = content.contactPhone.replace(/[^\d+]/g, "");

    return (
        <footer className={footerStyles.footerWrapper}>
                {/* Top Layer: brand statement from the CMS, or the large logo when empty */}
                <div className={footerStyles.topLayer}>
                    <div className={footerStyles.container}>
                        {content.brandHeadline ? (
                            <p className={footerStyles.brandHeadline}>
                                <RichHeadline content={content.brandHeadline} />
                            </p>
                        ) : (
                            <div className={footerStyles.logoWrapper}>
                                <Image
                                    src="/assets/Selatox Logo.svg"
                                    alt="Selatox Logo"
                                    width={602}
                                    height={101}
                                    className={footerStyles.logo}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Middle Layer: The Grid */}
                <div className={footerStyles.container}>
                    <div className={footerStyles.middleLayer}>
                        <div className={footerStyles.corporateColumn}>
                            <h3 className={footerStyles.eyebrow}>PT SELATOX BIO PHARMA</h3>
                            <div className={`${footerStyles.colContent} ${footerStyles.corporateText}`}>
                                {content.representativeName ? (
                                    <p>Representative: {content.representativeName}</p>
                                ) : null}
                                {content.companyAddress ? <p>{content.companyAddress}</p> : null}
                                {content.contactEmail || content.contactPhone ? (
                                    <p>
                                        {content.contactEmail ? (
                                            <a href={`mailto:${content.contactEmail}`} className={footerStyles.contactLink}>
                                                {content.contactEmail}
                                            </a>
                                        ) : null}
                                        {content.contactEmail && content.contactPhone ? " | " : null}
                                        {content.contactPhone ? (
                                            <a href={`tel:${phoneHref}`} className={footerStyles.contactLink}>
                                                {content.contactPhone}
                                            </a>
                                        ) : null}
                                    </p>
                                ) : null}
                            </div>
                        </div>

                        <div className={footerStyles.menuColumns}>
                            <div className={footerStyles.menuColumn}>
                                <h3 className={footerStyles.eyebrow}>Sitemap</h3>
                                <nav className={footerStyles.colContent} aria-label="Sitemap">
                                    {sitemapData.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={footerStyles.link}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </nav>
                            </div>

                            <div className={footerStyles.menuColumn}>
                                <h3 className={footerStyles.eyebrow}>About</h3>
                                <nav className={footerStyles.colContent} aria-label="About">
                                    {aboutData.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={footerStyles.link}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </nav>
                            </div>

                            <div className={footerStyles.menuColumn}>
                                <h3 className={footerStyles.eyebrow}>Career</h3>
                                <nav className={footerStyles.colContent} aria-label="Career">
                                    {careerData.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={footerStyles.link}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </nav>
                            </div>

                            <div className={footerStyles.menuColumn}>
                                <h3 className={footerStyles.eyebrow}>Legal & Social</h3>
                                <nav className={footerStyles.colContent} aria-label="Legal and social links">
                                    {legalData.map((item, idx) => (
                                        <Link
                                            key={idx}
                                            href={item.href}
                                            target={item.target}
                                            className={footerStyles.link}
                                            rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                </nav>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Layer */}
                <div className={footerStyles.container}>
                    <div className={footerStyles.bottomLayer}>
                        <div>
                            © {new Date().getFullYear()} {content.tradeName}. All Rights Reserved.
                        </div>
                        <button onClick={scrollToTop} className={footerStyles.backToTop} aria-label="Back to top">
                            Back to Top
                            <ArrowUp size={16} />
                        </button>
                    </div>
                </div>
            </footer>
    );
};
