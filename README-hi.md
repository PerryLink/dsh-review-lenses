# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | **हिन्दी** | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness सत्र समीक्षा दृश्य (Session review view) के लिए चार इन-मेमोरी होस्ट-साइड `ForgeLens` फ़िल्टर — जो खतरनाक SQL माइग्रेशन, लीक हुए सीक्रेट्स, IaC जोखिम और हटाए गए एक्सपोर्टेड API को हाइलाइट करते हैं।**

> संगतता: DSH `>=0.4.0-rc.1 <0.5.0-0` (`@deepseek-ai/dsh-experimental-forge-bundle` आवश्यक) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · शून्य रनटाइम निर्भरताएँ

## त्वरित शुरुआत

सुनिश्चित करें कि आपके प्रोफ़ाइल में `@deepseek-ai/dsh-experimental-forge-bundle` सक्षम है, फिर प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile web add dsh-review-lenses
```

DeepSeek Harness के सत्र समीक्षा दृश्य में `sql-migration`, `secret-leak`, `iac-risk`, या `api-breaking` लेंस चुनें।

## मुख्य क्षमताएँ

- **`sql-migration`**: विनाशकारी DDL, `TRUNCATE`, बिना `WHERE` के `DELETE` और नॉन-कॉनकरेंट इंडेक्स को चिह्नित करता है।
- **`secret-leak`**: जोड़ी गई पंक्तियों में AWS, GitHub, OpenAI, Slack टोकन और `api_key` लिटरल्स को पहचानता है।
- **`iac-risk`**: `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, पब्लिक ACL और `force_destroy` दिखाता है।
- **`api-breaking`**: पुराने और नए कोड की तुलना कर हटाए गए एक्सपोर्टेड प्रतीकों को हाइलाइट करता है।
- **शून्य-लागत इन-मेमोरी फ़िल्टरिंग**: कोई डिस्क I/O, नेटवर्क या मॉडल कॉल नहीं।

## कमांड और टूल

यह कोई Agent टूल या अलग UI नहीं जोड़ता; चारों लेंस सीधे DSH सत्र समीक्षा दृश्य में दिखाई देते हैं:

| लेंस ID | दायरा | लक्षित जोखिम |
| --- | --- | --- |
| `sql-migration` | नया पक्ष | विनाशकारी DDL, `TRUNCATE`, बिना शर्त `DELETE`, नॉन-कॉनकरेंट इंडेक्स |
| `secret-leak` | जोड़ी गई पंक्तियाँ | AWS/GitHub/OpenAI/Slack टोकन और `api_key` |
| `iac-risk` | नया पक्ष | प्रिविलेज्ड कंटेनर, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, पब्लिक ACL |
| `api-breaking` | पुराना बनाम नया | हटाए गए एक्सपोर्टेड प्रतीक नाम |

## कॉन्फ़िगरेशन

कोई अतिरिक्त कॉन्फ़िगरेशन कुंजी आवश्यक नहीं है; `cordis.patch.yml` (Cordis ID: `perrylink-review-lenses`) `ctx.forgePanel` उपलब्ध होने पर स्वतः सक्रिय होता है। विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ और ज्ञात सीमाएँ

- केवल सलाहकार फ़िल्टर है; कमिट को ब्लॉक या फ़ाइलों को संपादित नहीं करता।
- केवल सत्र समीक्षा दृश्य में काम करता है, स्टैंडअलोन Code Review पृष्ठ पर नहीं।
- हल्के नियम और प्रतीक अनुमान पर आधारित है; समर्पित सुरक्षा स्कैनर का विकल्प नहीं।

## विकास और लाइसेंस

```bash
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत प्रकाशित।
