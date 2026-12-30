# Translation Glossary and Rules

Source of truth for translating `src/i18n/en/{common,home,services,work,legal}.json` into all target locales. Both human translators and `scripts/translate.mjs` follow these rules.

Source language: **`en` (`en-US`)** — US English, concrete, plain verbs, short sentences, no hype.

## 1. Target locales and register

| Code | BCP 47 | OG locale | Native name | Formal address / register |
| --- | --- | --- | --- | --- |
| `de` | `de-DE` | `de_DE` | Deutsch | Formal `Sie` (`Sie` / `Ihre` / `Ihnen`, capitalized) |
| `fr` | `fr-FR` | `fr_FR` | Français | Formal `vous` |
| `nl` | `nl-NL` | `nl_NL` | Nederlands | Formal `u` (`u` / `uw`, lowercase) |
| `es` | `es-ES` | `es_ES` | Español | Formal `usted` (never `tú` or `vosotros`) |
| `zh` | `zh-CN` | `zh_CN` | 简体中文 | Simplified Chinese only, polite business `您` |
| `hi` | `hi-IN` | `hi_IN` | हिन्दी | Devanagari script, respectful formal `आप` |
| `ja` | `ja-JP` | `ja_JP` | 日本語 | Polite business `です/ます` form (*teineigo*) |
| `it` | `it-IT` | `it_IT` | Italiano | Formal `Lei` |
| `pt` | `pt-BR` | `pt_BR` | Português (Brasil) | Brazilian Portuguese, professional `você` (not `tu`, not `pt-PT`) |
| `ru` | `ru-RU` | `ru_RU` | Русский | Formal `вы` / `Вы` |

## 2. Never translate these names

Keep these exact Latin strings verbatim in every language:

- **Company names**: `Montclair Systems`, `Montclair Systems LLC`
- **Product names**: `Montclair Dispatch`, `Montclair Recall`, `Montclair Daybook`
- **Prior-work organisation / logo names** (NOT Montclair clients — see section 4):
  `BMW`, `Hewlett Packard Enterprise`, `Volkswagen`, `Atruvia`, `Porsche Holding`, `Volksbank`, `Buchinger Wilhelmi`, `Otto AI`, `Summ AI`
- **Products, cloud services, tools, frameworks, and libraries**:
  `Trino`, `Iceberg`, `Snowflake`, `PostgreSQL`, `Airflow`, `Prefect`, `S3`, `Jupyter`, `PySpark`, `Hadoop`, `AWS`, `Amazon EKS`, `EKS`, `Azure`, `Azure AKS`, `AKS`, `Google Cloud`, `Google GKE`, `GKE`, `Kubernetes`, `Red Hat OpenShift`, `OpenShift`, `ArgoCD`, `Istio`, `Vault`, `Terraform`, `Jenkins`, `GitLab CI`, `GitOps`, `CI/CD`, `Spring Boot`, `MinIO`, `Llama`, `Mistral`, `pgvector`, `ChromaDB`, `LangGraph`, `LangChain`, `TensorFlow`, `Kafka`, `RabbitMQ`, `TypeScript`, `Python`, `FastAPI`, `Flutter`, `Stripe`, `Unity`, `Google Tag Manager`, `GTM-WTC8MHWC`
- **Technical protocols, standards, and acronyms**:
  Keep `REST`, `API`, `SQL`, `ETL`, `VPC`, `VM`, `GPU`, `CPU`, `VR`, `SaaS`, `LLM`, `RAG`, `LSTM`, `ML`, `JSON`, `HTML`, `SSL`, `SSO`, `GDPR` intact.
  - For **`AI`**: use the standard local acronym where dominant (`KI` in German, `IA` in French/Spanish/Italian/Portuguese, `AI` in Dutch/Japanese/Chinese or `人工智能` in Chinese prose, `AI` in Hindi), and stay consistent inside a locale. Keep `AI` inside proper names (`Otto AI`, `Summ AI`).
- **URLs, identifiers, and slugs**:
  Never translate external URLs (`https://montclairsystemsgroup.com`, `https://cal.com/montclairsystems/30min`) or route slugs (`/work/.../`, `/services/.../`).

- **Quantitative / quant** means quantitative finance, never quantum physics. In Russian write
  `количественный трейдинг` (not `квантовый`); `Quant` may stay as a menu label.

- **Search snippets:** page titles (`title`) at most 65 characters and meta descriptions at most
  160. Say it shorter rather than letting search engines cut it off.

## 3. Voice and style

- **Native business wording, not word-for-word translation.** Write how a senior engineering consultancy actually speaks to CTOs, VPs of Engineering, and technical founders in that language.
- **Concrete over clever.** Prefer plain verbs and short sentences. Match the calm, factual tone of the English source.
- **Preserve honesty and restraint.** Phrases like "We do not promise a percentage before we have seen your bills" and "Infrastructure that is boring on purpose" should keep their understated, practical meaning — do not inflate them into marketing slogans.

## 4. Meaning distinctions and compliance rules

These rules are mandatory and override stylistic preferences:

1. **Prior work ≠ Montclair clients.**
   Any wording stating that engagements were *"delivered by our principals before founding Montclair Systems"* (or similar) **must** keep that strict distinction. Do NOT phrase these organisations or case studies as Montclair clients or Montclair company engagements.
2. **Not an investment adviser.**
   Keep the exact legal meaning of the *"not an investment adviser"* disclaimer unambiguous in every language (Montclair Systems provides engineering and systematic research/trading infrastructure, not investment advice and not regulated investment advisory services).
3. **Anonymous case studies.**
   Every case study must remain strictly anonymous. Do NOT add client names, company names, people's names, or geographic/place names that are not already in the English source.
4. **No trading performance figures.**
   Never mention or invent returns, alpha, Sharpe ratios, win rates, PnL, or backtest performance figures anywhere.
5. **No invented claims or figures.**
   Do NOT add percentages, savings claims, SLAs, testimonials, awards, certifications, or numbers that do not exist in the English source.
6. **No personal names.**
   Never insert individual people's names, founder names, or profile references.
7. **Imprint address stays in `legal.imprint` only.**
   The company street address and state appear only on the imprint page (`/imprint/`). Do not copy or repeat them in any other namespace or string.
8. **Authoritative privacy policy notice.**
   On non-English privacy pages, the key stating that the English version is authoritative must clearly state that the English version governs / is legally authoritative in case of discrepancy.
9. **Zero contact details.**
   Never put an email address, `@domain`, or phone number anywhere in any JSON file. Contact details live exclusively (reversed) in `src/scripts/mail.ts`.

## 5. Technical rules for JSON files

1. **Exact structure.**
   Each target locale must have the exact same five files (`common.json`, `home.json`, `services.json`, `work.json`, `legal.json`), exact same keys, exact same nesting, and exact same array lengths as `src/i18n/en/`. Do not add, remove, or rename keys.
2. **No empty strings.**
   Every string value must be non-empty, including strings that templates render only in certain locales (such as the privacy authoritative notice).
3. **Preserve inline HTML tags and exact `href` attributes.**
   - Keep inline tags such as `<a>...</a>` and `<em>...</em>` balanced and matching the source structure.
   - Keep `href` (and any other HTML attributes) **exact and verbatim**.
   - **Do NOT hardcode locale prefixes (like `/de/`, `/fr/`, `/ja/`) into `href` attributes.** Internal URLs in JSON remain locale-neutral (for example `/contact/`, `/#work`, `/services/kubernetes-consulting/`). Templates pass internal URLs through `localePath(lang, path)` at build time so every link resolves inside the active locale automatically while validation tests compare attributes directly against English.
4. **Preserve numbers and placeholders.**
   - Keep `{placeholder}`-style (or any other braced/template) tokens verbatim — do not translate variable names inside braces.
   - Keep all numeric figures and comparison operators faithful to the source (e.g. `120+`, `30,000`, `<100 ms`, `30`). Do not drop `+`, `<`, or units. Use clear local formatting only where prose requires it without changing the number or dropping the digit token checked by validation.
5. **Valid UTF-8 JSON.**
   Standard double quotes, no trailing commas, properly escaped internal quotes, no comments. Do not alter line breaks (`\n`) when a string intentionally encodes multiline body text (such as email template bodies).
6. **UI, meta, and accessibility strings.**
   Translate `aria-*` labels, `alt` texts, page `<title>` / meta descriptions, cookie-consent copy, and client-side labels naturally and concisely. Keep brand names (`| Montclair Systems`) exact in `<title>` tags.

## 6. Language-specific guidance

### German (`de`, `de-DE`)
- Use formal **`Sie`** consistently (capitalized `Sie`, `Ihre`, `Ihnen`).
- **Watch compound length and mobile width (360 px).** German compounds easily overflow narrow buttons, nav links, badges, and headings. Prefer concise business terms and natural hyphenation where helpful (e.g., *Cloud-Kostenoptimierung*, *Datenplattform-Beratung*, *SaaS-Entwicklung*, *Quant-Trading*). Avoid ultra-long unbreakable words in headings or navigation.
- Use standard German typography where appropriate (`„…“` quotes when quoting prose, keep JSON quotes straight `"`).
- Keep established English IT terms where natural in German enterprise consulting (`Lakehouse`, `Pipeline`, `Cluster`, `GitOps`, `Backtesting`).

### French (`fr`, `fr-FR`)
- Use formal **`vous`** consistently.
- Follow French punctuation conventions around `:`, `;`, `?`, `!`, and `« »` (narrow/non-breaking space where typographically expected, e.g. `\u00a0`).
- Use clear, crisp French business phrasing; avoid bloated calques in buttons and nav labels. Use standard IT wording (`entrepôt de données`, `pipeline`, `cluster`, `déploiement`, `reprise sur incident`), keeping tool/product names exact.

### Dutch (`nl`, `nl-NL`)
- Use formal **`u`** / **`uw`** (lowercase).
- Direct, sober, low-hype Dutch suits the Montclair voice well.
- Watch long compound nouns on mobile (360 px) in navigation, CTAs, and headings; split cleanly when a shorter phrasing reads better.

### Spanish (`es`, `es-ES`)
- Use formal **`usted`** consistently (never `tú` or `vosotros`).
- Clear, crisp business Spanish suited for enterprise IT teams. Keep nav labels, buttons, and section headings concise.
- Use standard technical terms (`arquitectura`, `canalización` or `pipeline`, `clúster`, `almacén de datos`, `despliegue`) and exact tool names.

### Italian (`it`, `it-IT`)
- Use formal **`Lei`** register consistently in direct address.
- Keep copy concise and technical rather than rhetorical. Common IT terms in Italian enterprise engineering (`lakehouse`, `pipeline`, `cluster`, `cloud`, `backtest`, `deploy`/`rilascio`) read more naturally than forced literal translations.

### Portuguese (`pt`, `pt-BR`)
- **Brazilian Portuguese only (`pt-BR`)** — avoid European Portuguese phrasing and vocabulary (e.g., avoid `ficheiro`, `equipa`, `utilizador`; prefer `arquivo`, `equipe`, `usuário`).
- Use professional **`você`** (formal/consultative B2B tone, never `tu`).
- Natural Brazilian tech terminology (`nuvem`/`cloud`, `aplicativo`, `implantação`, `repositório`, `pipeline`, `armazém de dados` / `data warehouse`).

### Simplified Chinese (`zh`, `zh-CN`)
- **Strictly Simplified Chinese characters.** Never mix in Traditional characters.
- Use polite business **`您`** when addressing the reader.
- Use full-width CJK punctuation (`，。：；？！“”（）`) in Chinese prose — do not leave ASCII commas or periods inside Chinese sentences.
- Use clean visual spacing between Chinese text and Latin words/numbers (e.g. `Kubernetes 集群`, `30 分钟通话`, `120+ 家合作银行`).
- Prefer crisp, idiomatic Chinese engineering/consulting terminology instead of literal translation of English sentence structures. Keep headings short and balanced.

### Japanese (`ja`, `ja-JP`)
- Use polite business **`です/ます`** form throughout (including UI labels that form sentences; noun phrases are fine for short nav items, buttons, and tags).
- Use **katakana** for established general technical loanwords (e.g. `データプラットフォーム`, `データウェアハウス`, `レイクハウス`, `パイプライン`, `クラスター`, `クラウド`, `マイクロサービス`, `モニタリング`, `バックテスト`, `デプロイ`, `ノートブック`).
- Keep brand, product, and tool names in Latin script (`Montclair Systems`, `Trino`, `Kubernetes`, `OpenShift`, `Snowflake`, `TensorFlow`, `Kafka`, etc.).
- Use full-width Japanese punctuation (`、。：「」（）`). Recast English clauses into natural Japanese word order instead of translating word-for-word.

### Hindi (`hi`, `hi-IN`)
- Write in **Devanagari script** using a respectful, formal **`आप`** register.
- Aim for clear, modern professional business Hindi natural to engineering leaders and founders in India — avoid overly archaic/Sanskritized phrasing where plain modern Hindi is clearer, and avoid casual Hinglish.
- Keep company, product, and tool names in exact Latin script (`Montclair Systems`, `Kubernetes`, `Trino`, `Snowflake`, `OpenShift`, `TensorFlow`, `Kafka`, etc.). Standard technical acronyms (`API`, `LLM`, `RAG`, `SaaS`, `ETL`, `CI/CD`) stay in Latin script.
- Use Devanagari purna viram (`।`) consistently at the end of full Hindi prose sentences (keep ASCII `.` only inside URLs, version strings, or Latin proper nouns). Keep nav labels and headings concise.

## 7. Quick terminology notes

- **Principals / "before founding Montclair Systems"**: the principals are the people who founded the company. Use the natural word for "founders" — not "partners" (which reads as partner companies above client logos) and not an anglicism: `de` *Gründer* (`Gründern`), `fr` *fondateurs*, `nl` *oprichters*, `es` *fundadores*, `zh` *创始人*, `hi` *संस्थापक* (*संस्थापकों*), `ja` *創業メンバー*, `it` *fondatori*, `pt` *fundadores*, `ru` *основатели*. Always keep prior work explicitly before the company existed, never "our clients".
- **Free 30-minute call**: natural equivalent of an initial no-cost 30-minute introductory/consultation call.
- **Not an investment adviser**: explicit legal disclaimer equivalent — do not soften to "informational only" or omit the concept of regulated investment advice.
- **Parallel run / reconciliation checks**: old and new systems run side by side while outputs are compared before cutover.
- **Open-weight models**: models whose weights are publicly available (distinct from generic "open source" where accuracy matters).
- **Kill switch** (quant): emergency stop mechanism for trading/execution pipelines.
- **Lineage** (data): end-to-end traceability of data from source to report.

## 8. Checklist before finishing a locale

- [ ] All five JSON files exist with identical keys and array lengths to `src/i18n/en/`.
- [ ] No empty strings.
- [ ] Exact company, product, organisation, and tool names preserved verbatim.
- [ ] Formal address register applied consistently across all five files.
- [ ] Prior work strictly distinguished from Montclair clients; no personal names added; no trading performance figures or invented claims added.
- [ ] "Not an investment adviser" disclaimer meaning exact; privacy authoritative notice clearly states English governs.
- [ ] Zero email addresses, `@domain` strings, or phone numbers anywhere.
- [ ] Inline tags (`<a>`, `<em>`) and `href` attributes preserved verbatim with NO hardcoded locale prefixes and NO translated slugs.
- [ ] Numbers, operators (`+`, `<`), units, and `{...}` placeholders preserved.
- [ ] Headings, nav items, and buttons concise enough to avoid horizontal overflow at 360 px.
