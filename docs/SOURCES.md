# Evidence sources and review scope

Source notes are original summaries. Primary-source pages were reviewed 2026-12-31. The local rule catalog is static, not a live fetch, and each verdict links the page supporting its specific predicate.

| Source | Supported predicate and scope |
| --- | --- |
| [NASA About the Planets](https://science.nasa.gov/solar-system/planets/) | Count and ordering of recognized Solar System planets; largest planet |
| [NASA Our Solar System](https://science.nasa.gov/svs/our-solar-system/) | Sun is a star |
| [NASA Moon Phases](https://science.nasa.gov/moon/moon-phases/) | Visible lunar light comes from solar illumination |
| [NASA Mars Facts](https://science.nasa.gov/mars/facts/) | Fourth planet from Sun |
| [CDC Antibiotic Prescribing and Use](https://www.cdc.gov/antibiotic-use/about/index.html) | Antibiotics do not treat viral infections; no advice about individual prescriptions |
| [USGS Yellowstone's Boiling Waters](https://www.usgs.gov/observatories/yvo/news/how-hot-are-yellowstones-boiling-waters-some-are-hotter-than-others) | Pure water at standard atmosphere; variable local pressure matters |
| [NIST CODATA c](https://physics.nist.gov/cuu/Constants/Value/c.html) | Exactly 299,792,458 m/s for light in vacuum under the SI definition |
| [NOAA Ocean Service](https://oceanservice.noaa.gov/facts/howmanyoceans.html) | About 71% of Earth surface; explicit rounded interval policy |

The NOAA rule supports a claim within one percentage point of the published 71%, contradicts a claim at least five percentage points away, and abstains in between. These are conservative project comparison thresholds, not NOAA uncertainty estimates.

[World Bank Open Data population indicator](https://data.worldbank.org/indicator/SP.POP.TOTL) is licensed CC BY 4.0. The live adapter uses [official API call structures](https://datahelpdesk.worldbank.org/knowledgebase/articles/898581) and checks annual source 2, country code, date, indicator and finite nonmissing whole-person observation. Only the allowlisted country and year can vary. It does not compare a vague claim about population with a different measure.

For arbitrary topics, the search assistant suggests a source family for manual research; it never treats search results or domain reputation as proof.
