import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { episodes, episodeListenPathSegment, getLatestEpisode } from "@/lib/episode/catalog";
import { linkLocale } from "@/lib/routing/link-locale";
import { PAGE_SECTION_ID, ROUTES, listenEpisodePath } from "@/lib/routing/routes";
import { BRAND_NAME } from "@/lib/site/brand";

import { HeroWaveform } from "./hero-waveform";
import styles from "./hero.module.css";

export async function Hero({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "hero" });
  const hrefLocale = linkLocale(locale);
  const latestEpisode = getLatestEpisode(episodes);
  if (!latestEpisode) {
    return null;
  }

  return (
    <section id={PAGE_SECTION_ID.top} className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.label}>
            <svg
              width="26"
              height="22"
              viewBox="0 0 26 22"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden
            >
              <path d="M2 8v6m5-10v14m5-17v20m5-15v10m5-8v6" />
            </svg>
            {BRAND_NAME} / Podcast
          </p>
          <h1 className={styles.title}>
            {t("headline")}{" "}
            <em>
              {t("emphasis")}
              <span>.</span>
            </em>
          </h1>
          <p className={styles.summary}>{t("summary")}</p>
          <div className={styles.actions}>
            <Link
              href={listenEpisodePath(episodeListenPathSegment(latestEpisode))}
              locale={hrefLocale}
              className={styles.listen}
            >
              <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor" aria-hidden>
                <path d="M1 1L13 8 1 15Z" />
              </svg>
              {t("latestEpisode")}
            </Link>
            <Link href={ROUTES.episodes} locale={hrefLocale}>
              {t("allEpisodes")}
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden
              >
                <path d="M2 9h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
        <div className={styles.art} aria-hidden>
          <HeroWaveform />
        </div>
      </div>
    </section>
  );
}
