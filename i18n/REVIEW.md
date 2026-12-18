# Kannada translations to review

Every interface text of the website and the Flutter app, in English and Kannada. The same file (`src/i18n/strings.json` in the website, `assets/i18n/strings.json` in the app) feeds both, so fixing a Kannada text here fixes it in both.

How to review: read the **Kannada** column. Rows whose note starts with **UNSURE** are the ones the translator was not certain about (loanword vs. Kannada word, spelling, or tone). To change a text, edit the `kn` value of that key in `src/i18n/strings.json` and copy the file to `assets/i18n/strings.json` in the app.

Texts in `{curly braces}` are filled in by the app (a number, a date, a name); keep them as they are. Keys ending in `.one` / `.other` are the singular and plural forms (Kannada uses the same word for both). Content from the database (event titles, books, lyrics, astottara) is never translated.

Dates use Kannada weekday and month names with Western digits (15 ಅಕ್ಟೋಬರ್ 2026). Times say the part of the day first in Kannada ("ಸಂಜೆ 6:00"), and plain AM / PM in English.


## Language

| Key | English | Kannada | Note |
|---|---|---|---|
| `lang.name.en` | English | English |  |
| `lang.name.kn` | ಕನ್ನಡ | ಕನ್ನಡ |  |
| `lang.switchTo` | Switch language to {name} | ಭಾಷೆಯನ್ನು {name} ಗೆ ಬದಲಿಸಿ |  |
| `lang.setting` | Language / ಭಾಷೆ | Language / ಭಾಷೆ | Both languages written, as asked. |

## Common

| Key | English | Kannada | Note |
|---|---|---|---|
| `common.back` | Back | ಹಿಂದೆ |  |
| `common.close` | Close | ಮುಚ್ಚಿ |  |
| `common.tryAgain` | Try again | ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ |  |
| `common.loading` | Loading | ಲೋಡ್ ಆಗುತ್ತಿದೆ |  |
| `common.loadingDots` | Loading… | ಲೋಡ್ ಆಗುತ್ತಿದೆ… |  |
| `common.somethingWrong` | Something went wrong | ಏನೋ ತೊಂದರೆಯಾಯಿತು | Heading of error screens. |
| `common.loadError` | Could not load. Please check your internet connection. | ಲೋಡ್ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ. |  |
| `common.notFound` | Not found | ಸಿಗಲಿಲ್ಲ |  |
| `common.nothingFound` | Nothing found | ಏನೂ ಸಿಗಲಿಲ್ಲ | "ಏನೂ ಸಿಗಲಿಲ್ಲ". |
| `common.tryDifferentWord` | Try a different word. | ಬೇರೆ ಪದ ಪ್ರಯತ್ನಿಸಿ. |  |
| `common.today` | Today | ಇಂದು |  |
| `common.tomorrow` | Tomorrow | ನಾಳೆ |  |
| `common.next` | Next | ಮುಂದಿನದು |  |
| `common.previous` | Previous | ಹಿಂದಿನದು |  |
| `common.on` | On | ಆನ್ |  |
| `common.off` | Off | ಆಫ್ |  |
| `common.read` | Read | ಓದಿ |  |
| `common.photos` | Photos | ಫೋಟೋಗಳು |  |
| `common.open` | Open | ತೆರೆಯಿರಿ |  |
| `common.allow` | Allow | ಅನುಮತಿಸಿ |  |
| `common.cancel` | Cancel | ರದ್ದುಮಾಡಿ |  |
| `common.noData` | No data available | ಮಾಹಿತಿ ಇಲ್ಲ |  |
| `common.clear` | Clear | ಅಳಿಸಿ |  |
| `common.retry` | Retry | ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ |  |

## Main sections

| Key | English | Kannada | Note |
|---|---|---|---|
| `nav.books` | Books | ಪುಸ್ತಕಗಳು |  |
| `nav.audiobooks` | Audiobooks | ಆಡಿಯೋ ಪುಸ್ತಕಗಳು | UNSURE: "ಆಡಿಯೋ ಪುಸ್ತಕಗಳು" is the usual term; "ಶ್ರವಣ ಪುಸ್ತಕಗಳು" is more formal. |
| `nav.astottara` | Astottara | ಅಷ್ಟೋತ್ತರ | Name of the 108 names text; kept as ಅಷ್ಟೋತ್ತರ. |
| `nav.audio` | Audio | ಆಡಿಯೋ |  |
| `nav.lyrics` | Lyrics | ಸಾಹಿತ್ಯ | Lyrics = song/bhajan words. "ಸಾಹಿತ್ಯ" is the usual word; "ಭಜನೆಗಳು" or "ಗೀತೆಗಳು" are alternatives. |
| `nav.events` | Events | ಕಾರ್ಯಕ್ರಮಗಳು |  |
| `nav.panchang` | Panchang | ಪಂಚಾಂಗ |  |
| `nav.gallery` | Gallery | ಗ್ಯಾಲರಿ |  |
| `nav.contact` | Contact | ಸಂಪರ್ಕ |  |
| `nav.notices` | Notices | ಪ್ರಕಟಣೆಗಳು | UNSURE: "Notices" and "Announcements" both use ಪ್ರಕಟಣೆಗಳು; "ಸೂಚನೆಗಳು" is another option. |
| `nav.settings` | Settings | ಸೆಟ್ಟಿಂಗ್‌ಗಳು | Exact spelling asked for: ಸೆಟ್ಟಿಂಗ್‌ಗಳು (with the joiner after ಟ್ಟಿಂಗ್). |
| `nav.search` | Search | ಹುಡುಕಿ |  |
| `nav.privacy` | Privacy | ಗೌಪ್ಯತೆ |  |
| `nav.event` | Event | ಕಾರ್ಯಕ್ರಮ | Title of one event page. |

## Home

| Key | English | Kannada | Note |
|---|---|---|---|
| `home.explore` | Explore | ವಿಭಾಗಗಳು | Screen-reader name of the tile list. |
| `home.search` | Search books, audio, lyrics… | ಪುಸ್ತಕ, ಆಡಿಯೋ, ಸಾಹಿತ್ಯ ಹುಡುಕಿ… |  |
| `home.nowPlaying` | Now playing | ಈಗ ಪ್ಲೇ ಆಗುತ್ತಿದೆ |  |
| `home.newCount` | , {n} new | , {n} ಹೊಸದು |  |
| `home.photoAlt` | Sri Arjuna Avadhoota Guruji | ಶ್ರೀ ಅರ್ಜುನ ಅವಧೂತ ಗುರೂಜಿ | Spoken description of the photo. |
| `home.nameLine1` | Sri Arjuna | ಶ್ರೀ ಅರ್ಜುನ | Two lines under the photo on small phones. |
| `home.nameLine2` | Avadhoota Guruji | ಅವಧೂತ ಗುರೂಜಿ |  |
| `home.trust` | SNSDS Trust · Mysuru | SNSDS ಟ್ರಸ್ಟ್ · ಮೈಸೂರು |  |
| `home.announcements` | Announcements | ಪ್ರಕಟಣೆಗಳು |  |
| `home.announcementsNew` | Announcements, {n} new | ಪ್ರಕಟಣೆಗಳು, {n} ಹೊಸದು |  |

## iPhone install hint

| Key | English | Kannada | Note |
|---|---|---|---|
| `ios.title` | Add to Home Screen | ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ |  |
| `ios.heading` | Add Arjun Guruji to your Home Screen | Arjun Guruji ಅನ್ನು ನಿಮ್ಮ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ | Brand name kept in English letters. |
| `ios.steps` | Tap **Share**, then **Add to Home Screen**. | **Share** ಒತ್ತಿ, ನಂತರ **Add to Home Screen** ಒತ್ತಿ. | The **bold** marks stay; the iPhone menu names stay in English. |

## Today card

| Key | English | Kannada | Note |
|---|---|---|---|
| `today.title` | Today | ಇಂದು |  |
| `today.dateIst` | {date} · IST | {date} · IST |  |
| `today.panchangError` | Could not load Panchang. | ಪಂಚಾಂಗ ಲೋಡ್ ಆಗಲಿಲ್ಲ. |  |
| `today.loadingPanchang` | Loading Panchang | ಪಂಚಾಂಗ ಲೋಡ್ ಆಗುತ್ತಿದೆ |  |
| `today.panchangaLabel` | Today's Panchanga | ಇಂದಿನ ಪಂಚಾಂಗ |  |
| `today.happeningNow` | Happening now | ಈಗ ನಡೆಯುತ್ತಿದೆ |  |
| `today.todaysProgramme` | Today's programme | ಇಂದಿನ ಕಾರ್ಯಕ್ರಮ |  |
| `today.nextProgramme` | Next programme | ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮ |  |
| `today.details` | Details | ವಿವರಗಳು |  |
| `today.none` | No upcoming programmes announced yet. | ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮಗಳ ಪ್ರಕಟಣೆ ಇನ್ನೂ ಆಗಿಲ್ಲ. |  |
| `today.programmeError` | Could not load the next programme. | ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮ ಲೋಡ್ ಆಗಲಿಲ್ಲ. |  |
| `today.loadingProgramme` | Loading next programme | ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮ ಲೋಡ್ ಆಗುತ್ತಿದೆ |  |
| `today.moreLive` | +{n} more happening now | +{n} ಇನ್ನಷ್ಟು ಈಗ ನಡೆಯುತ್ತಿವೆ | UNSURE: wording of "+2 more happening now". |
| `today.until` | Until {when} | {when} ವರೆಗೆ |  |
| `today.allDayToday` | All day today | ಇಂದು ಇಡೀ ದಿನ |  |
| `today.weekly` | {day} · Weekly | {day} · ಪ್ರತಿ ವಾರ |  |

## Dates

| Key | English | Kannada | Note |
|---|---|---|---|
| `date.weekday.long.sun` | Sunday | ಭಾನುವಾರ |  |
| `date.weekday.long.mon` | Monday | ಸೋಮವಾರ |  |
| `date.weekday.long.tue` | Tuesday | ಮಂಗಳವಾರ |  |
| `date.weekday.long.wed` | Wednesday | ಬುಧವಾರ |  |
| `date.weekday.long.thu` | Thursday | ಗುರುವಾರ |  |
| `date.weekday.long.fri` | Friday | ಶುಕ್ರವಾರ |  |
| `date.weekday.long.sat` | Saturday | ಶನಿವಾರ |  |
| `date.weekday.short.sun` | Sun | ಭಾನು | UNSURE: short forms ಭಾನು/ಸೋಮ/ಮಂಗಳ/ಬುಧ/ಗುರು/ಶುಕ್ರ/ಶನಿ drop "ವಾರ"; they must fit a narrow date block. |
| `date.weekday.short.mon` | Mon | ಸೋಮ |  |
| `date.weekday.short.tue` | Tue | ಮಂಗಳ |  |
| `date.weekday.short.wed` | Wed | ಬುಧ |  |
| `date.weekday.short.thu` | Thu | ಗುರು |  |
| `date.weekday.short.fri` | Fri | ಶುಕ್ರ |  |
| `date.weekday.short.sat` | Sat | ಶನಿ |  |
| `date.month.long.jan` | January | ಜನವರಿ |  |
| `date.month.long.feb` | February | ಫೆಬ್ರವರಿ |  |
| `date.month.long.mar` | March | ಮಾರ್ಚ್ |  |
| `date.month.long.apr` | April | ಏಪ್ರಿಲ್ |  |
| `date.month.long.may` | May | ಮೇ |  |
| `date.month.long.jun` | June | ಜೂನ್ |  |
| `date.month.long.jul` | July | ಜುಲೈ |  |
| `date.month.long.aug` | August | ಆಗಸ್ಟ್ |  |
| `date.month.long.sep` | September | ಸೆಪ್ಟೆಂಬರ್ |  |
| `date.month.long.oct` | October | ಅಕ್ಟೋಬರ್ |  |
| `date.month.long.nov` | November | ನವೆಂಬರ್ |  |
| `date.month.long.dec` | December | ಡಿಸೆಂಬರ್ |  |
| `date.month.short.jan` | Jan | ಜನ | Short month names are abbreviations; they have to fit a narrow date block. |
| `date.month.short.feb` | Feb | ಫೆಬ್ರ |  |
| `date.month.short.mar` | Mar | ಮಾರ್ಚ್ |  |
| `date.month.short.apr` | Apr | ಏಪ್ರಿ |  |
| `date.month.short.may` | May | ಮೇ |  |
| `date.month.short.jun` | Jun | ಜೂನ್ |  |
| `date.month.short.jul` | Jul | ಜುಲೈ |  |
| `date.month.short.aug` | Aug | ಆಗ |  |
| `date.month.short.sep` | Sep | ಸೆಪ್ಟೆ |  |
| `date.month.short.oct` | Oct | ಅಕ್ಟೋ |  |
| `date.month.short.nov` | Nov | ನವೆಂ |  |
| `date.month.short.dec` | Dec | ಡಿಸೆಂ |  |

## Times

| Key | English | Kannada | Note |
|---|---|---|---|
| `time.clock` | {h}:{m} {p} | {p} {h}:{m} | Kannada puts the part of the day first: "ಸಂಜೆ 6:00". |
| `time.period.dawn` | AM | ರಾತ್ರಿ | 12 midnight to 4 am. |
| `time.period.morning` | AM | ಬೆಳಿಗ್ಗೆ | 4 am to 12 noon. |
| `time.period.afternoon` | PM | ಮಧ್ಯಾಹ್ನ | UNSURE: where afternoon ends and evening starts (here 4 pm). |
| `time.period.evening` | PM | ಸಂಜೆ | 4 pm to 9 pm. |
| `time.period.night` | PM | ರಾತ್ರಿ | 9 pm to midnight. |
| `time.justNow` | Just now | ಈಗಷ್ಟೇ | "ಈಗಷ್ಟೇ" = just now. |
| `time.yesterday` | Yesterday | ನಿನ್ನೆ |  |
| `time.minutesAgo.one` | {n} minute ago | {n} ನಿಮಿಷದ ಹಿಂದೆ | UNSURE: "{n} ನಿಮಿಷದ ಹಿಂದೆ" vs "{n} ನಿಮಿಷಗಳ ಹಿಂದೆ" (plural form used for 2 or more). |
| `time.minutesAgo.other` | {n} minutes ago | {n} ನಿಮಿಷಗಳ ಹಿಂದೆ |  |
| `time.hoursAgo.one` | {n} hour ago | {n} ಗಂಟೆಯ ಹಿಂದೆ |  |
| `time.hoursAgo.other` | {n} hours ago | {n} ಗಂಟೆಗಳ ಹಿಂದೆ |  |
| `time.hour.one` | {n} hour | {n} ಗಂಟೆ |  |
| `time.hour.other` | {n} hours | {n} ಗಂಟೆ |  |
| `time.minute.one` | {n} minute | {n} ನಿಮಿಷ |  |
| `time.minute.other` | {n} minutes | {n} ನಿಮಿಷ |  |
| `time.second.one` | {n} second | {n} ಸೆಕೆಂಡ್ |  |
| `time.second.other` | {n} seconds | {n} ಸೆಕೆಂಡ್ |  |

## Lengths

| Key | English | Kannada | Note |
|---|---|---|---|
| `len.min` | {m} min | {m} ನಿಮಿಷ |  |
| `len.hourMin` | {h} h {m} min | {h} ಗಂಟೆ {m} ನಿಮಿಷ |  |

## Notices

| Key | English | Kannada | Note |
|---|---|---|---|
| `notices.group.today` | Today | ಇಂದು |  |
| `notices.group.week` | This week | ಈ ವಾರ |  |
| `notices.group.earlier` | Earlier | ಹಿಂದಿನವು | UNSURE: "ಹಿಂದಿನವು" for "Earlier". |
| `notices.error` | Couldn't load announcements. Check your internet and try again. | ಪ್ರಕಟಣೆಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |
| `notices.emptyTitle` | No announcements yet | ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಕಟಣೆಗಳಿಲ್ಲ |  |
| `notices.emptyMessage` | New announcements from the trust will appear here. | ಟ್ರಸ್ಟ್‌ನ ಹೊಸ ಪ್ರಕಟಣೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. |  |
| `notices.viewPicture` | View picture: {title} | ಚಿತ್ರ ನೋಡಿ: {title} |  |
| `notices.newSr` | New: | ಹೊಸದು: |  |
| `notices.popupLabel` | New announcement | ಹೊಸ ಪ್ರಕಟಣೆ |  |
| `notices.view` | View | ನೋಡಿ |  |
| `notices.emptyHint` | New programmes and notices will appear here. | ಹೊಸ ಕಾರ್ಯಕ್ರಮ ಮತ್ತು ಪ್ರಕಟಣೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. |  |
| `notices.refreshFailed` | Couldn't refresh. Showing the last list. | ಹೊಸದಾಗಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಹಿಂದಿನ ಪಟ್ಟಿಯನ್ನು ತೋರಿಸಲಾಗಿದೆ. |  |
| `notices.new` | New | ಹೊಸದು |  |
| `notices.photoSr` | Photo. Double tap to see it full screen | ಫೋಟೋ. ಪೂರ್ಣ ಪರದೆಯಲ್ಲಿ ನೋಡಲು ಎರಡು ಸಲ ಒತ್ತಿ |  |
| `notices.enlarge` | Enlarge | ದೊಡ್ಡದು ಮಾಡಿ |  |
| `notices.loadingSr` | Loading announcements | ಪ್ರಕಟಣೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ |  |

## Events

| Key | English | Kannada | Note |
|---|---|---|---|
| `events.showAs` | Show events as | ಕಾರ್ಯಕ್ರಮಗಳ ನೋಟ |  |
| `events.list` | List | ಪಟ್ಟಿ |  |
| `events.calendar` | Calendar | ಕ್ಯಾಲೆಂಡರ್ |  |
| `events.todayHeading` | Today · {date} | ಇಂದು · {date} |  |
| `events.comingUp` | Coming up | ಮುಂಬರುವವು | Section title for upcoming programmes. |
| `events.noSpecial` | No special programmes announced yet. | ವಿಶೇಷ ಕಾರ್ಯಕ್ರಮಗಳ ಪ್ರಕಟಣೆ ಇನ್ನೂ ಆಗಿಲ್ಲ. |  |
| `events.everyWeek` | Every week | ಪ್ರತಿ ವಾರ |  |
| `events.past` | Past programmes | ಕಳೆದ ಕಾರ್ಯಕ್ರಮಗಳು |  |
| `events.pastYear` | Past programmes {year} | ಕಳೆದ ಕಾರ್ಯಕ್ರಮಗಳು {year} |  |
| `events.showFewer` | Show fewer | ಕಡಿಮೆ ತೋರಿಸಿ |  |
| `events.showOlder` | Show older programmes ({n}) | ಹಳೆಯ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ತೋರಿಸಿ ({n}) | UNSURE: long for a button on a small phone. |
| `events.prevMonth` | Previous month | ಹಿಂದಿನ ತಿಂಗಳು |  |
| `events.nextMonth` | Next month | ಮುಂದಿನ ತಿಂಗಳು |  |
| `events.backToToday` | Back to today | ಇಂದಿಗೆ ಹಿಂತಿರುಗಿ |  |
| `events.dayCount.one` | {date}, {n} programme | {date}, {n} ಕಾರ್ಯಕ್ರಮ | Read aloud by screen readers for each calendar day. |
| `events.dayCount.other` | {date}, {n} programmes | {date}, {n} ಕಾರ್ಯಕ್ರಮಗಳು |  |
| `events.dayNone` | {date}, no programmes | {date}, ಕಾರ್ಯಕ್ರಮಗಳಿಲ್ಲ |  |
| `events.dayList` | Programmes on this day | ಈ ದಿನದ ಕಾರ್ಯಕ್ರಮಗಳು |  |
| `events.dayEmpty` | No programmes on this day. | ಈ ದಿನ ಯಾವುದೇ ಕಾರ್ಯಕ್ರಮವಿಲ್ಲ. |  |
| `events.nextProgrammeOn` | Next programme: {date} | ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮ: {date} |  |
| `events.panchangForDay` | Panchang for this day | ಈ ದಿನದ ಪಂಚಾಂಗ |  |
| `events.photoCount.one` | {n} photo | {n} ಫೋಟೋ |  |
| `events.photoCount.other` | {n} photos | {n} ಫೋಟೋಗಳು |  |
| `events.programmeCount.one` | {n} programme | {n} ಕಾರ್ಯಕ್ರಮ |  |
| `events.programmeCount.other` | {n} programmes | {n} ಕಾರ್ಯಕ್ರಮಗಳು |  |
| `events.weekly` | Weekly | ಪ್ರತಿ ವಾರ |  |
| `events.allDay` | All day | ಇಡೀ ದಿನ |  |
| `events.cancelled` | Cancelled | ರದ್ದಾಗಿದೆ | Badge: "ರದ್ದಾಗಿದೆ". |
| `events.happeningNow` | Happening now | ಈಗ ನಡೆಯುತ್ತಿದೆ |  |
| `events.next` | Next: {date} | ಮುಂದಿನದು: {date} |  |
| `events.underWay` | Under way | ನಡೆಯುತ್ತಿದೆ | Badge for a festival that has started: "ನಡೆಯುತ್ತಿದೆ". |
| `events.notFoundTitle` | Event not found | ಕಾರ್ಯಕ್ರಮ ಸಿಗಲಿಲ್ಲ |  |
| `events.notFoundMessage` | This event may have been removed. | ಈ ಕಾರ್ಯಕ್ರಮವನ್ನು ತೆಗೆದಿರಬಹುದು. |  |
| `events.allEvents` | All events | ಎಲ್ಲಾ ಕಾರ್ಯಕ್ರಮಗಳು |  |
| `events.every` | Every {day} | ಪ್ರತಿ {day} |  |
| `events.linkCopied` | Link copied | ಲಿಂಕ್ ನಕಲಾಯಿತು |  |
| `events.shareFailed` | Could not share. Copy the address from the browser. | ಹಂಚಿಕೊಳ್ಳಲಾಗಲಿಲ್ಲ. ಬ್ರೌಸರ್‌ನಿಂದ ವಿಳಾಸವನ್ನು ನಕಲಿಸಿ. |  |
| `events.openPhoto` | Open photo | ಫೋಟೋ ತೆರೆಯಿರಿ |  |
| `events.openPhotoN` | Open photo {n} | ಫೋಟೋ {n} ತೆರೆಯಿರಿ |  |
| `events.photoAlt` | {title}, photo {n} | {title}, ಫೋಟೋ {n} |  |
| `events.cancelledNote` | This programme has been cancelled. | ಈ ಕಾರ್ಯಕ್ರಮ ರದ್ದಾಗಿದೆ. |  |
| `events.noLongerWeekly` | No longer held every week. | ಇನ್ನು ಮುಂದೆ ಪ್ರತಿ ವಾರ ನಡೆಯುವುದಿಲ್ಲ. |  |
| `events.ended` | This programme has ended. | ಈ ಕಾರ್ಯಕ್ರಮ ಮುಗಿದಿದೆ. |  |
| `events.directions` | Directions | ದಾರಿ ತೋರಿಸಿ | UNSURE: "ದಾರಿ ತೋರಿಸಿ" (show the way); Google Maps uses "ನಿರ್ದೇಶನಗಳು". |
| `events.share` | Share | ಹಂಚಿಕೊಳ್ಳಿ |  |
| `events.guest` | Guest: {name} | ಅತಿಥಿ: {name} |  |
| `events.about` | About | ವಿವರ | UNSURE: heading of the description; "ವಿವರ" used instead of "ಬಗ್ಗೆ". |
| `events.schedule` | Schedule | ಕಾರ್ಯಸೂಚಿ | UNSURE: "ಕಾರ್ಯಸೂಚಿ" (agenda); "ವೇಳಾಪಟ್ಟಿ" is the common word for timetable. |
| `events.timesIst` | times in IST | ಸಮಯ IST ಯಲ್ಲಿ |  |
| `events.timeContactPre` | For the time, please | ಸಮಯಕ್ಕಾಗಿ ದಯವಿಟ್ಟು |  |
| `events.timeContactLink` | contact the trust | ಟ್ರಸ್ಟ್ ಅನ್ನು ಸಂಪರ್ಕಿಸಿ |  |
| `events.videos` | Videos | ವೀಡಿಯೊಗಳು |  |
| `events.watchVideo` | Watch video | ವೀಡಿಯೊ ನೋಡಿ |  |
| `events.watchVideoN` | Watch video {n} | ವೀಡಿಯೊ {n} ನೋಡಿ |  |
| `events.seriesNotFound` | This programme may have been removed. | ಈ ಕಾರ್ಯಕ್ರಮವನ್ನು ತೆಗೆದಿರಬಹುದು. |  |
| `events.dayN` | Day {n} | ದಿನ {n} |  |
| `events.weeklyContinue` | Weekly programmes continue as usual. | ವಾರದ ಕಾರ್ಯಕ್ರಮಗಳು ಎಂದಿನಂತೆ ನಡೆಯುತ್ತವೆ. |  |
| `events.dayToday` | , today | , ಇಂದು |  |
| `events.loadError` | Could not load programmes. Please check your internet connection. | ಕಾರ್ಯಕ್ರಮಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ. |  |
| `events.refreshFailed` | Could not refresh. Showing the last list. | ಹೊಸದಾಗಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಹಿಂದಿನ ಪಟ್ಟಿಯನ್ನು ತೋರಿಸಲಾಗಿದೆ. |  |
| `events.loadingSr` | Loading programmes | ಕಾರ್ಯಕ್ರಮಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ |  |
| `events.photoGridSr` | {label}, photo {i} of {n}. Open photo | {label}, ಫೋಟೋ {i} / {n}. ಫೋಟೋ ತೆರೆಯಿರಿ |  |
| `events.openPhotoFull` | Open photo full screen | ಫೋಟೋ ಪೂರ್ಣ ಪರದೆಯಲ್ಲಿ ತೆರೆಯಿರಿ |  |
| `events.openLinkError` | Could not open the link. | ಲಿಂಕ್ ತೆರೆಯಲಾಗಲಿಲ್ಲ. |  |

## Photo viewer

| Key | English | Kannada | Note |
|---|---|---|---|
| `viewer.label` | {title} photos | {title} ಫೋಟೋಗಳು |  |
| `viewer.count` | Photo {i} of {n} | ಫೋಟೋ {i} / {n} |  |

## Settings

| Key | English | Kannada | Note |
|---|---|---|---|
| `settings.reading` | Reading | ಓದುವಿಕೆ |  |
| `settings.background` | Background | ಹಿನ್ನೆಲೆ |  |
| `settings.theme.light` | Light | ಬಿಳಿ |  |
| `settings.theme.sepia` | Sepia | ಸೆಪಿಯಾ | "ಸೆಪಿಯಾ" kept as the familiar loanword (a warm brownish paper colour). |
| `settings.theme.dark` | Dark | ಕಪ್ಪು |  |
| `settings.font` | Font | ಅಕ್ಷರ ಶೈಲಿ |  |
| `settings.font.modern` | Modern | ಆಧುನಿಕ | Names the sans-serif font style. |
| `settings.font.classic` | Classic | ಸಾಂಪ್ರದಾಯಿಕ | UNSURE: "ಸಾಂಪ್ರದಾಯಿಕ" (traditional) for the serif font style. |
| `settings.textSize` | Text size | ಅಕ್ಷರದ ಗಾತ್ರ |  |
| `settings.sizeOf` | {n} of {m} | {n} / {m} |  |
| `settings.smaller` | Smaller text | ಸಣ್ಣ ಅಕ್ಷರ |  |
| `settings.larger` | Larger text | ದೊಡ್ಡ ಅಕ್ಷರ |  |
| `settings.preview` | Live preview of reading text. | ಓದುವ ಪಠ್ಯದ ಮಾದರಿ. |  |
| `settings.usage` | Usage statistics | ಬಳಕೆಯ ಅಂಕಿಅಂಶ | UNSURE: "ಬಳಕೆಯ ಅಂಕಿಅಂಶ" for "Usage statistics". |
| `settings.usageText` | Count visits with Google Analytics to help improve the site. Nothing is used for ads. | ಸೈಟ್ ಸುಧಾರಿಸಲು Google Analytics ಮೂಲಕ ಭೇಟಿಗಳನ್ನು ಎಣಿಸಲಾಗುತ್ತದೆ. ಜಾಹೀರಾತಿಗೆ ಏನನ್ನೂ ಬಳಸುವುದಿಲ್ಲ. |  |
| `settings.appearance` | Appearance | ಕಾಣುವ ರೀತಿ |  |
| `settings.readingTheme` | Reading Theme | ಓದುವ ಹಿನ್ನೆಲೆ |  |
| `settings.fontStyle` | Font Style | ಅಕ್ಷರ ಶೈಲಿ |  |
| `settings.notifications` | Notifications | ನೋಟಿಫಿಕೇಶನ್‌ಗಳು | Familiar loanword. |
| `settings.push` | Push Notifications | ಪುಶ್ ನೋಟಿಫಿಕೇಶನ್‌ಗಳು |  |
| `settings.pushOn` | Receive alerts for events and updates | ಕಾರ್ಯಕ್ರಮ ಮತ್ತು ಹೊಸ ಮಾಹಿತಿಯ ಸೂಚನೆ ಪಡೆಯಿರಿ |  |
| `settings.pushBlocked` | Blocked in your phone settings | ನಿಮ್ಮ ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ತಡೆಯಲಾಗಿದೆ |  |
| `settings.openPhone` | Open phone settings | ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ |  |
| `settings.openPhoneNote` | Allow notifications for this app, then come back. | ಈ ಆ್ಯಪ್‌ಗೆ ನೋಟಿಫಿಕೇಶನ್ ಅನುಮತಿಸಿ, ನಂತರ ಇಲ್ಲಿಗೆ ಹಿಂದಿರುಗಿ. |  |
| `settings.blockedNote` | Notifications are blocked for this app on your phone. | ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಈ ಆ್ಯಪ್‌ಗೆ ನೋಟಿಫಿಕೇಶನ್ ತಡೆಯಲಾಗಿದೆ. |  |
| `settings.openSettings` | Open settings | ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ |  |
| `settings.panchangCity` | City for Panchang | ಪಂಚಾಂಗಕ್ಕೆ ನಗರ |  |
| `settings.about` | About | ಬಗ್ಗೆ |  |
| `settings.shareApp` | Share App | ಆ್ಯಪ್ ಹಂಚಿಕೊಳ್ಳಿ |  |
| `settings.shareText` | Check out Arjun Guruji app: {url} | Arjun Guruji ಆ್ಯಪ್ ನೋಡಿ: {url} |  |
| `settings.privacy` | Privacy Policy | ಗೌಪ್ಯತಾ ನೀತಿ |  |
| `settings.privacyError` | Could not open the privacy policy. | ಗೌಪ್ಯತಾ ನೀತಿ ತೆರೆಯಲಾಗಲಿಲ್ಲ. |  |
| `settings.version` | App Version | ಆ್ಯಪ್ ಆವೃತ್ತಿ |  |
| `settings.reset` | Reset to Defaults | ಮೊದಲಿನಂತೆ ಮಾಡಿ |  |
| `settings.resetTitle` | Reset Settings? | ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಮೊದಲಿನಂತೆ ಮಾಡಬೇಕೇ? |  |
| `settings.resetText` | This will restore all preferences to their default values. | ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು ಮೊದಲಿನ ಸ್ಥಿತಿಗೆ ಬರುತ್ತವೆ. |  |
| `settings.resetButton` | Reset | ಮೊದಲಿನಂತೆ ಮಾಡಿ |  |
| `settings.selectCity` | Select City | ನಗರ ಆರಿಸಿ |  |
| `settings.searchCityHint` | Search city... | ನಗರ ಹುಡುಕಿ... |  |

## Usage statistics

| Key | English | Kannada | Note |
|---|---|---|---|
| `usage.dontAllow` | Don't allow | ಅನುಮತಿಸಬೇಡಿ | Settings choice next to "ಅನುಮತಿಸಿ". |
| `usage.counted` | Visits are being counted. | ಭೇಟಿಗಳನ್ನು ಎಣಿಸಲಾಗುತ್ತಿದೆ. |  |
| `usage.notCounted` | Visits are not counted. | ಭೇಟಿಗಳನ್ನು ಎಣಿಸುವುದಿಲ್ಲ. |  |
| `usage.notChosen` | You haven't chosen yet. | ನೀವು ಇನ್ನೂ ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ. |  |

## Cookie question

| Key | English | Kannada | Note |
|---|---|---|---|
| `consent.label` | Cookies | ಕುಕೀಸ್ | Screen-reader name of the cookie question. |
| `consent.text` | May we count visits to improve this site? This uses cookies from Google Analytics. Nothing is used for ads. | ಈ ಸೈಟ್ ಸುಧಾರಿಸಲು ಭೇಟಿಗಳನ್ನು ಎಣಿಸಬಹುದೇ? ಇದಕ್ಕೆ Google Analytics ಕುಕೀಸ್ ಬಳಸಲಾಗುತ್ತದೆ. ಜಾಹೀರಾತಿಗೆ ಏನನ್ನೂ ಬಳಸುವುದಿಲ್ಲ. | UNSURE: "ಕುಕೀಸ್" loanword used for cookies. |
| `consent.no` | No thanks | ಬೇಡ |  |

## Panchang page

| Key | English | Kannada | Note |
|---|---|---|---|
| `panchang.date` | Date | ದಿನಾಂಕ |  |
| `panchang.invalidDate` | That date is invalid. Showing today. | ಆ ದಿನಾಂಕ ಸರಿಯಿಲ್ಲ. ಇಂದಿನದನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ. |  |
| `panchang.city` | City: {city} | ನಗರ: {city} |  |
| `panchang.searchCity` | Search city | ನಗರ ಹುಡುಕಿ |  |
| `panchang.cityPlaceholder` | Type a city name | ನಗರದ ಹೆಸರು ಟೈಪ್ ಮಾಡಿ |  |
| `panchang.citiesError` | Could not load cities. | ನಗರಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. |  |
| `panchang.citiesLoading` | Loading cities… | ನಗರಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ… |  |
| `panchang.cities` | Cities | ನಗರಗಳು |  |
| `panchang.selected` | Selected | ಆಯ್ಕೆಯಾಗಿದೆ |  |
| `panchang.noCities` | No cities found. Try another name. | ಯಾವುದೇ ನಗರ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಹೆಸರು ಪ್ರಯತ್ನಿಸಿ. |  |
| `panchang.language` | Language | ಭಾಷೆ |  |
| `panchang.timeFormat` | Time format | ಸಮಯದ ರೂಪ | Already existed on the Panchang page as "ಸಮಯದ ರೂಪ". |
| `panchang.prevDaySr` | Previous day | ಹಿಂದಿನ ದಿನ |  |
| `panchang.todaySr` | Go to today | ಇಂದಿಗೆ ಹೋಗಿ |  |
| `panchang.nextDaySr` | Next day | ಮುಂದಿನ ದಿನ |  |
| `panchang.pickDate` | Pick a date | ದಿನಾಂಕ ಆರಿಸಿ |  |
| `panchang.cityChange` | City: {city}  ·  Change | ನಗರ: {city}  ·  ಬದಲಿಸಿ |  |
| `panchang.citySr` | City {city}. Change city | ನಗರ {city}. ನಗರ ಬದಲಿಸಿ |  |
| `panchang.timePanchanga` | Panchanga (24+) | ಪಂಚಾಂಗ (24+) |  |
| `panchang.timeClock` | Clock (24 hours) | ಗಡಿಯಾರ (24 ಗಂಟೆ) |  |
| `panchang.chooseDate` | Choose a date | ದಿನಾಂಕ ಆರಿಸಿ |  |
| `panchang.calculatingSr` | Calculating the Panchang | ಪಂಚಾಂಗ ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ |  |
| `panchang.calculating` | Calculating… | ಲೆಕ್ಕ ಹಾಕಲಾಗುತ್ತಿದೆ… |  |
| `panchang.failed` | The Panchang could not be calculated for this day and city. Please try again. | ಈ ದಿನ ಮತ್ತು ನಗರಕ್ಕೆ ಪಂಚಾಂಗ ಲೆಕ್ಕ ಹಾಕಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |
| `panchang.chooseCity` | Choose your city | ನಿಮ್ಮ ನಗರ ಆರಿಸಿ |  |

## Search

| Key | English | Kannada | Note |
|---|---|---|---|
| `search.titles` | Search titles | ಶೀರ್ಷಿಕೆಗಳನ್ನು ಹುಡುಕಿ |  |
| `search.emptyTitle` | Search books, astottara, audio and lyrics | ಪುಸ್ತಕ, ಅಷ್ಟೋತ್ತರ, ಆಡಿಯೋ, ಸಾಹಿತ್ಯ ಹುಡುಕಿ |  |
| `search.emptyMessage` | Type in Kannada or in English letters, like guru, sai or sreedhara. | ಕನ್ನಡದಲ್ಲಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ, ಉದಾ: guru, sai, sreedhara. | The examples (guru, sai, sreedhara) are typed in English letters on purpose. |
| `search.tryDifferent` | Try a different word or spelling. | ಬೇರೆ ಪದ ಅಥವಾ ಕಾಗುಣಿತ ಪ್ರಯತ್ನಿಸಿ. |  |
| `search.sectionError` | Could not load {section}. | {section} ಲೋಡ್ ಆಗಲಿಲ್ಲ. |  |
| `search.sectionLoading` | Loading {section} | {section} ಲೋಡ್ ಆಗುತ್ತಿದೆ |  |
| `search.nothingFound` | Nothing found. Try a different word or spelling. | ಏನೂ ಸಿಗಲಿಲ್ಲ. ಬೇರೆ ಪದ ಅಥವಾ ಕಾಗುಣಿತ ಪ್ರಯತ್ನಿಸಿ. |  |
| `search.src.books` | books | ಪುಸ್ತಕಗಳು |  |
| `search.src.astottara` | astottaras | ಅಷ್ಟೋತ್ತರಗಳು |  |
| `search.src.audio` | audio | ಆಡಿಯೋ |  |
| `search.src.lyrics` | lyrics | ಸಾಹಿತ್ಯ |  |
| `search.sec.book` | Book | ಪುಸ್ತಕ |  |
| `search.sec.astottara` | Astottara | ಅಷ್ಟೋತ್ತರ |  |
| `search.sec.audio` | Audio | ಆಡಿಯೋ |  |
| `search.sec.lyrics` | Lyrics | ಸಾಹಿತ್ಯ |  |
| `search.count.one` | {n} result | {n} ಫಲಿತಾಂಶ |  |
| `search.count.other` | {n} results | {n} ಫಲಿತಾಂಶಗಳು |  |
| `search.searching` | Searching… | ಹುಡುಕುತ್ತಿದ್ದೇವೆ… |  |
| `search.loadingLists` | Loading the lists. | ಪಟ್ಟಿಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ. |  |
| `search.loadFailTitle` | Could not load the search. | ಹುಡುಕಾಟ ಲೋಡ್ ಆಗಲಿಲ್ಲ. |  |
| `search.loadFailMessage` | Check your internet and try again. | ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |

## Books

| Key | English | Kannada | Note |
|---|---|---|---|
| `books.search` | Search books | ಪುಸ್ತಕಗಳನ್ನು ಹುಡುಕಿ |  |
| `books.none` | No books found | ಪುಸ್ತಕಗಳು ಸಿಗಲಿಲ್ಲ |  |
| `books.pdf` | PDF | PDF |  |
| `books.notFound` | Book not found | ಪುಸ್ತಕ ಸಿಗಲಿಲ್ಲ |  |
| `books.mayBeRemoved` | It may have been removed. | ಅದನ್ನು ತೆಗೆದಿರಬಹುದು. |  |
| `books.listen` | Listen to this book | ಈ ಪುಸ್ತಕವನ್ನು ಕೇಳಿ |  |
| `books.listenSub` | Audiobook · {length} · text follows the voice | ಆಡಿಯೋ ಪುಸ್ತಕ · {length} · ಧ್ವನಿಯ ಜೊತೆ ಪಠ್ಯ ಸಾಗುತ್ತದೆ | UNSURE: "ಧ್ವನಿಯ ಜೊತೆ ಪಠ್ಯ ಸಾಗುತ್ತದೆ" = the text moves along with the voice. |
| `books.continueReading` | Continue reading | ಓದುವುದನ್ನು ಮುಂದುವರಿಸಿ | "Continue reading". |
| `books.notAvailableTitle` | Not available yet | ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ |  |
| `books.notAvailable` | This book is not available to read yet. | ಈ ಪುಸ್ತಕ ಓದಲು ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ. |  |
| `books.nextChapter` | Next chapter · {n} | ಮುಂದಿನ ಅಧ್ಯಾಯ · {n} |  |
| `books.prevChapter` | Previous chapter · {n} | ಹಿಂದಿನ ಅಧ್ಯಾಯ · {n} |  |
| `books.allChapters` | All chapters | ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳು |  |
| `books.chapters` | Chapters | ಅಧ್ಯಾಯಗಳು |  |
| `books.listenButton` | Listen | ಕೇಳಿ |  |
| `books.chapterNotFound` | Chapter not found | ಅಧ್ಯಾಯ ಸಿಗಲಿಲ್ಲ |  |
| `books.searchHint` | Search books... | ಪುಸ್ತಕ ಹುಡುಕಿ... |  |
| `books.allTitle` | All Books | ಎಲ್ಲಾ ಪುಸ್ತಕಗಳು |  |
| `books.listenSubNoLength` | Audiobook · text follows the voice | ಆಡಿಯೋ ಪುಸ್ತಕ · ಧ್ವನಿಯ ಜೊತೆ ಪಠ್ಯ ಸಾಗುತ್ತದೆ |  |
| `books.openError` | Couldn't open the book. Check your internet and try again. | ಪುಸ್ತಕ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |

## Astottara

| Key | English | Kannada | Note |
|---|---|---|---|
| `astottara.search` | Search astottaras | ಅಷ್ಟೋತ್ತರಗಳನ್ನು ಹುಡುಕಿ |  |
| `astottara.searchHint` | Search astottaras... | ಅಷ್ಟೋತ್ತರ ಹುಡುಕಿ... |  |
| `astottara.title` | Astottaras | ಅಷ್ಟೋತ್ತರಗಳು |  |

## Lyrics

| Key | English | Kannada | Note |
|---|---|---|---|
| `lyrics.search` | Search all lyrics | ಎಲ್ಲಾ ಸಾಹಿತ್ಯ ಹುಡುಕಿ |  |
| `lyrics.none` | No lyrics found | ಸಾಹಿತ್ಯ ಸಿಗಲಿಲ್ಲ |  |
| `lyrics.songs.one` | {n} song | {n} ಹಾಡು | Count of lyrics in a category. |
| `lyrics.songs.other` | {n} songs | {n} ಹಾಡುಗಳು |  |
| `lyrics.searchInList` | Search in this list | ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಹುಡುಕಿ |  |
| `lyrics.categories` | Lyrics Categories | ಸಾಹಿತ್ಯ ವಿಭಾಗಗಳು |  |
| `lyrics.noCategories` | No Category available | ಯಾವುದೇ ವಿಭಾಗ ಇಲ್ಲ |  |
| `lyrics.searchHint` | Search lyrics... | ಸಾಹಿತ್ಯ ಹುಡುಕಿ... |  |

## PDF reader

| Key | English | Kannada | Note |
|---|---|---|---|
| `pdf.error` | This book could not be opened. Please check your internet connection. | ಈ ಪುಸ್ತಕ ತೆರೆಯಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ. |  |
| `pdf.opening` | Opening the book… | ಪುಸ್ತಕ ತೆರೆಯುತ್ತಿದೆ… |  |
| `pdf.prevPage` | Previous page | ಹಿಂದಿನ ಪುಟ |  |
| `pdf.nextPage` | Next page | ಮುಂದಿನ ಪುಟ |  |
| `pdf.goToPage` | Go to page | ಪುಟಕ್ಕೆ ಹೋಗಿ |  |
| `pdf.zoomOut` | Zoom out | ಚಿಕ್ಕದು ಮಾಡಿ | UNSURE: "ಚಿಕ್ಕದು ಮಾಡಿ" for zoom out. |
| `pdf.zoomIn` | Zoom in | ದೊಡ್ಡದು ಮಾಡಿ | UNSURE: "ದೊಡ್ಡದು ಮಾಡಿ" for zoom in. |
| `pdf.printNote` | This book can be read on the website. | ಈ ಪುಸ್ತಕವನ್ನು ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಓದಬಹುದು. |  |
| `pdf.page` | Page {n} | ಪುಟ {n} |  |
| `pdf.noUrl` | No PDF URL available for this book. | ಈ ಪುಸ್ತಕಕ್ಕೆ PDF ಲಭ್ಯವಿಲ್ಲ. |  |
| `pdf.noInternet` | No internet connection. Please connect to download the PDF. | ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಇಲ್ಲ. PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕಿಸಿ. |  |
| `pdf.downloadFailed` | Failed to download PDF. Please try again. | PDF ಡೌನ್‌ಲೋಡ್ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |
| `pdf.downloading` | Downloading PDF: {p}% | PDF ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ: {p}% |  |
| `pdf.loadingPdf` | Loading PDF... | PDF ಲೋಡ್ ಆಗುತ್ತಿದೆ... |  |
| `pdf.pageHint` | Pg | ಪು |  |

## Audio

| Key | English | Kannada | Note |
|---|---|---|---|
| `audio.needsInternet` | Audio needs an internet connection. | ಆಡಿಯೋಗೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು. |  |
| `audio.noneTitle` | No audio yet | ಇನ್ನೂ ಆಡಿಯೋ ಇಲ್ಲ |  |
| `audio.checkSoon` | Please check again soon. | ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ನೋಡಿ. |  |
| `audio.listNotFound` | This audio list could not be found. | ಈ ಆಡಿಯೋ ಪಟ್ಟಿ ಸಿಗಲಿಲ್ಲ. |  |
| `audio.noTracks` | No tracks yet | ಇನ್ನೂ ಆಡಿಯೋಗಳಿಲ್ಲ |  |
| `audio.tracks.one` | {n} track | {n} ಆಡಿಯೋ | "Track" is an audio item (bhajan, discourse, etc.). Used ಆಡಿಯೋ rather than ಹಾಡು because some are not songs. |
| `audio.tracks.other` | {n} tracks | {n} ಆಡಿಯೋಗಳು |  |
| `audio.playAll` | Play all | ಎಲ್ಲವನ್ನೂ ಪ್ಲೇ ಮಾಡಿ |  |
| `audio.shuffle` | Shuffle | ಶಫಲ್ | UNSURE: "ಶಫಲ್" loanword (random order); "ಯಾದೃಚ್ಛಿಕ" is too formal. |
| `audio.nowPlaying` | Now playing | ಈಗ ಪ್ಲೇ ಆಗುತ್ತಿದೆ |  |
| `audio.playing` | Playing | ಪ್ಲೇ ಆಗುತ್ತಿದೆ |  |
| `audio.paused` | Paused | ನಿಲ್ಲಿಸಲಾಗಿದೆ |  |
| `audio.loading` | Loading | ಲೋಡ್ ಆಗುತ್ತಿದೆ |  |
| `audio.hasLyrics` | Lyrics | ಸಾಹಿತ್ಯ | Small tag on a track that has lyrics. |
| `audio.playerTitle` | Audio player | ಆಡಿಯೋ ಪ್ಲೇಯರ್ |  |
| `audio.view.art` | Image | ಚಿತ್ರ |  |
| `audio.view.lyrics` | Lyrics | ಸಾಹಿತ್ಯ |  |
| `audio.view.queue` | Up next | ಮುಂದಿನವು |  |
| `audio.show` | Show | ತೋರಿಸಿ |  |
| `audio.nowPlayingTitle` | Now playing: {title} | ಈಗ ಪ್ಲೇ ಆಗುತ್ತಿದೆ: {title} |  |
| `audio.pausedTitle` | Paused: {title} | ನಿಲ್ಲಿಸಲಾಗಿದೆ: {title} |  |
| `audio.cantPlayTrack` | Couldn't play this track. | ಈ ಆಡಿಯೋ ಪ್ಲೇ ಆಗಲಿಲ್ಲ. |  |
| `audio.checkInternet` | Check your internet. | ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ. |  |
| `audio.trackNotFound` | Track not found | ಆಡಿಯೋ ಸಿಗಲಿಲ್ಲ |  |
| `audio.linkOld` | This audio link may be old. | ಈ ಆಡಿಯೋ ಲಿಂಕ್ ಹಳೆಯದಾಗಿರಬಹುದು. |  |
| `audio.seeList` | See the audio list | ಆಡಿಯೋ ಪಟ್ಟಿ ನೋಡಿ |  |
| `audio.noLyrics` | No lyrics for this track | ಈ ಆಡಿಯೋಗೆ ಸಾಹಿತ್ಯ ಇಲ್ಲ |  |
| `audio.lyricsRegion` | Lyrics | ಸಾಹಿತ್ಯ |  |
| `audio.previous` | Previous | ಹಿಂದಿನದು |  |
| `audio.next` | Next | ಮುಂದಿನದು |  |
| `audio.play` | Play | ಪ್ಲೇ |  |
| `audio.pause` | Pause | ನಿಲ್ಲಿಸಿ | Pause button: "ನಿಲ್ಲಿಸಿ" (stop) is clearer than "ವಿರಾಮ" for most listeners. |
| `audio.shuffleState` | Shuffle: {state} | ಶಫಲ್: {state} |  |
| `audio.repeatState` | Repeat: {state} | ರಿಪೀಟ್: {state} | UNSURE: "ರಿಪೀಟ್" loanword. |
| `audio.repeatOff` | Off | ಆಫ್ |  |
| `audio.repeatAll` | All | ಎಲ್ಲಾ | UNSURE: repeat the whole list. |
| `audio.repeatOne` | One | ಒಂದು | UNSURE: repeat the same track. |
| `audio.skipBack` | −10 s | −10 ಸೆ | Short label on the 10-second buttons: "ಸೆ" = seconds. |
| `audio.skipForward` | +10 s | +10 ಸೆ |  |
| `audio.skipBackSr` | Back 10 seconds | 10 ಸೆಕೆಂಡ್ ಹಿಂದೆ |  |
| `audio.skipForwardSr` | Forward 10 seconds | 10 ಸೆಕೆಂಡ್ ಮುಂದೆ |  |
| `audio.seek` | Seek | ಪ್ಲೇ ಸ್ಥಾನ | Screen-reader name of the seek slider. |
| `audio.seekValue` | {a} of {b} | {b} ರಲ್ಲಿ {a} | Screen reader: "{a} of {b}" (played of total). |
| `audio.elapsed` | Elapsed | ಕಳೆದ ಸಮಯ |  |
| `audio.total` | Total | ಒಟ್ಟು ಸಮಯ |  |
| `audio.mini.label` | Now playing | ಈಗ ಪ್ಲೇ ಆಗುತ್ತಿದೆ |  |
| `audio.mini.open` | Open player: {title} | ಪ್ಲೇಯರ್ ತೆರೆಯಿರಿ: {title} |  |
| `audio.mini.failed` | Couldn't play. Tap Try again. | ಪ್ಲೇ ಆಗಲಿಲ್ಲ. "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ" ಒತ್ತಿ. |  |
| `audio.mini.loading` | Loading… | ಲೋಡ್ ಆಗುತ್ತಿದೆ… |  |
| `audio.categoriesTitle` | Audio Categories | ಆಡಿಯೋ ವಿಭಾಗಗಳು |  |
| `audio.needsInternetRetry` | Audio needs an internet connection. Check your internet and try again. | ಆಡಿಯೋಗೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |
| `audio.onlineOnly` | Audio is online-only. Connect to the internet to load tracks. | ಆಡಿಯೋ ಇಂಟರ್ನೆಟ್‌ನಲ್ಲಿ ಮಾತ್ರ ಲಭ್ಯ. ಹಾಡುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕಿಸಿ. |  |
| `audio.noTracksSoon` | No tracks yet. Please check again soon. | ಇನ್ನೂ ಹಾಡುಗಳಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ನೋಡಿ. |  |
| `audio.trackError` | Couldn't play this track. Check your internet and try again. | ಈ ಹಾಡು ಪ್ಲೇ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |
| `audio.untitled` | Untitled track | ಹೆಸರಿಲ್ಲದ ಹಾಡು |  |
| `audio.couldntPlay` | Couldn't play | ಪ್ಲೇ ಆಗಲಿಲ್ಲ |  |
| `audio.tapTryAgain` | Couldn't play. Tap Try again. | ಪ್ಲೇ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಒತ್ತಿ. |  |
| `audio.backSkip` | Back 10 s | ಹಿಂದೆ 10 ಸೆ |  |
| `audio.forwardSkip` | Forward 10 s | ಮುಂದೆ 10 ಸೆ |  |

## Audiobooks

| Key | English | Kannada | Note |
|---|---|---|---|
| `ab.intro` | Listen to the books, with the text following along. | ಪುಸ್ತಕಗಳನ್ನು ಕೇಳಿ, ಪಠ್ಯ ಜೊತೆಜೊತೆಗೆ ಸಾಗುತ್ತದೆ. |  |
| `ab.chapterCount` | {n} chapters · {length} | {n} ಅಧ್ಯಾಯಗಳು · {length} |  |
| `ab.continueChapter` | Continue · Chapter {n} | ಮುಂದುವರಿಸಿ · ಅಧ್ಯಾಯ {n} |  |
| `ab.start` | Start listening | ಕೇಳಲು ಪ್ರಾರಂಭಿಸಿ |  |
| `ab.notFound` | Audiobook not found | ಆಡಿಯೋ ಪುಸ್ತಕ ಸಿಗಲಿಲ್ಲ |  |
| `ab.label` | Audiobook | ಆಡಿಯೋ ಪುಸ್ತಕ |  |
| `ab.continue` | Continue listening | ಕೇಳುವುದನ್ನು ಮುಂದುವರಿಸಿ |  |
| `ab.chapterLeft` | Chapter {n} · {time} left | ಅಧ್ಯಾಯ {n} · {time} ಬಾಕಿ | UNSURE: "ಬಾಕಿ" (remaining) for "left". |
| `ab.chapters` | Chapters | ಅಧ್ಯಾಯಗಳು |  |
| `ab.heard` | Heard | ಕೇಳಿದ್ದಾಯಿತು | UNSURE: "ಕೇಳಿದ್ದಾಯಿತು" (already heard). |
| `ab.left` | {time} left | {time} ಬಾಕಿ | UNSURE: "ಬಾಕಿ" (remaining) for "left". |
| `ab.openError` | Couldn't open this chapter. | ಈ ಅಧ್ಯಾಯ ತೆರೆಯಲಾಗಲಿಲ್ಲ. |  |
| `ab.chapterNotFound` | Chapter not found | ಅಧ್ಯಾಯ ಸಿಗಲಿಲ್ಲ |  |
| `ab.chapter` | Chapter {n} | ಅಧ್ಯಾಯ {n} |  |
| `ab.readWithoutAudio` | Read this chapter without audio | ಈ ಅಧ್ಯಾಯವನ್ನು ಆಡಿಯೋ ಇಲ್ಲದೆ ಓದಿ |  |
| `ab.changeBackground` | Change background colour | ಹಿನ್ನೆಲೆ ಬಣ್ಣ ಬದಲಿಸಿ |  |
| `ab.chapterMinutes` | Chapter {n} · {m} min | ಅಧ್ಯಾಯ {n} · {m} ನಿಮಿಷ |  |
| `ab.upNext` | Up next · Chapter {n} | ಮುಂದಿನದು · ಅಧ್ಯಾಯ {n} |  |
| `ab.backToNow` | Back to now | ಈಗಿನ ಸ್ಥಳಕ್ಕೆ ಹೋಗಿ | Pill that scrolls back to the sentence being read. |
| `ab.cantPlay` | Couldn't play. | ಪ್ಲೇ ಆಗಲಿಲ್ಲ. |  |
| `ab.position` | Position in chapter | ಅಧ್ಯಾಯದಲ್ಲಿ ಸ್ಥಾನ |  |
| `ab.prevChapter` | Previous chapter | ಹಿಂದಿನ ಅಧ್ಯಾಯ |  |
| `ab.nextChapter` | Next chapter | ಮುಂದಿನ ಅಧ್ಯಾಯ |  |
| `ab.speedLabel` | Speed {x} times. Change speed | ವೇಗ {x} ಪಟ್ಟು. ವೇಗ ಬದಲಿಸಿ | Screen reader: speed 1.25 times. |
| `ab.speed` | Speed | ವೇಗ |  |
| `ab.sleepTimer` | Sleep timer | ಸ್ಲೀಪ್ ಟೈಮರ್ | UNSURE: "ಸ್ಲೀಪ್ ಟೈಮರ್" loanword; a Kannada alternative is "ನಿದ್ರಾ ಟೈಮರ್". |
| `ab.allChapters` | All chapters | ಎಲ್ಲಾ ಅಧ್ಯಾಯಗಳು |  |
| `ab.sleepSubtitle` | Playback fades out and pauses | ಪ್ಲೇ ನಿಧಾನವಾಗಿ ಕಡಿಮೆಯಾಗಿ ನಿಲ್ಲುತ್ತದೆ | UNSURE: "playback fades out and pauses". |
| `ab.sleep` | Sleep | ಸ್ಲೀಪ್ | Short label under the moon button. |
| `ab.endOfChShort` | End of ch. | ಅಧ್ಯಾಯದ ಕೊನೆ | Short label while the timer is set to the end of the chapter. |
| `ab.minutesOption` | {m} minutes | {m} ನಿಮಿಷ |  |
| `ab.endOfChapter` | End of this chapter | ಈ ಅಧ್ಯಾಯದ ಕೊನೆಯಲ್ಲಿ |  |
| `ab.turnOffSleep` | Turn off sleep timer | ಸ್ಲೀಪ್ ಟೈಮರ್ ಆಫ್ ಮಾಡಿ |  |
| `ab.playing` | Playing | ಪ್ಲೇ ಆಗುತ್ತಿದೆ |  |
| `ab.thisChapter` | This chapter | ಈ ಅಧ್ಯಾಯ |  |
| `ab.subtitle` | {book} · {n} chapters | {book} · {n} ಅಧ್ಯಾಯಗಳು |  |
| `ab.docTitle` | Audiobook | ಆಡಿಯೋ ಪುಸ್ತಕ |  |
| `ab.continueAt` | Continue · Chapter {n} at {at} | ಮುಂದುವರಿಸಿ · ಅಧ್ಯಾಯ {n}, {at} ರಿಂದ |  |
| `ab.openBooksError` | Couldn't open the audiobooks. | ಆಡಿಯೋ ಪುಸ್ತಕಗಳು ತೆರೆಯಲಾಗಲಿಲ್ಲ. |  |
| `ab.openBookError` | Couldn't open this audiobook. | ಈ ಆಡಿಯೋ ಪುಸ್ತಕ ತೆರೆಯಲಾಗಲಿಲ್ಲ. |  |
| `ab.rowSr` | Chapter {n}, {title}, {status} | ಅಧ್ಯಾಯ {n}, {title}, {status} |  |
| `ab.cardSr` | {title}. {count} chapters, {length}. {label} | {title}. {count} ಅಧ್ಯಾಯಗಳು, {length}. {label} |  |
| `ab.chapterCountOnly` | {n} chapters | {n} ಅಧ್ಯಾಯಗಳು |  |
| `ab.listenChapter` | Listen to this chapter | ಈ ಅಧ್ಯಾಯವನ್ನು ಕೇಳಿ |  |
| `ab.prevShort` | Prev | ಹಿಂದೆ |  |
| `ab.nextShort` | Next | ಮುಂದೆ |  |
| `ab.checkInternet` | Couldn't play. Check your internet. | ಪ್ಲೇ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ. |  |

## Reader

| Key | English | Kannada | Note |
|---|---|---|---|
| `reader.theme.light` | Light background | ಬಿಳಿ ಹಿನ್ನೆಲೆ |  |
| `reader.theme.sepia` | Sepia background | ಸೆಪಿಯಾ ಹಿನ್ನೆಲೆ | See settings.theme.sepia. |
| `reader.theme.dark` | Dark background | ಕಪ್ಪು ಹಿನ್ನೆಲೆ |  |
| `reader.contents` | Contents | ವಿಷಯಸೂಚಿ | "ವಿಷಯಸೂಚಿ" = table of contents. |
| `reader.textSize` | Text size {n} of {m} | ಅಕ್ಷರದ ಗಾತ್ರ {n} / {m} |  |
| `reader.failed` | Failed to load content | ವಿಷಯ ಲೋಡ್ ಆಗಲಿಲ್ಲ |  |
| `reader.nextPlace` | Next · {place} | ಮುಂದೆ · {place} |  |
| `reader.endOfBook` | End of book | ಪುಸ್ತಕದ ಕೊನೆ |  |
| `reader.backToContents` | Back to contents | ವಿಷಯಸೂಚಿಗೆ ಹಿಂತಿರುಗಿ |  |
| `reader.clearHighlights` | Clear highlights | ಹೈಲೈಟ್ ತೆಗೆಯಿರಿ | UNSURE: "ಹೈಲೈಟ್" loanword. |
| `reader.position` | Reading position | ಓದುವ ಸ್ಥಾನ |  |
| `reader.prevSection` | Previous section | ಹಿಂದಿನ ವಿಭಾಗ |  |
| `reader.nextSection` | Next section | ಮುಂದಿನ ವಿಭಾಗ |  |
| `reader.openContents` | Open contents | ವಿಷಯಸೂಚಿ ತೆರೆಯಿರಿ |  |
| `reader.placeOf` | {place} of {max} · Contents | {place} / {max} · ವಿಷಯಸೂಚಿ |  |
| `reader.after` | After {n} | {n} ರ ನಂತರ | UNSURE: shown for unnumbered sections: "after 12". |
| `reader.before` | Before {n} | {n} ರ ಮೊದಲು | UNSURE: shown for unnumbered sections: "before 1". |
| `reader.enterNumber` | Enter a number from 1 to {max}. | 1 ರಿಂದ {max} ರವರೆಗಿನ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ. |  |
| `reader.backToReading` | Back to reading | ಓದಲು ಹಿಂತಿರುಗಿ |  |
| `reader.sections` | {title} · {n} sections | {title} · {n} ವಿಭಾಗಗಳು |  |
| `reader.startReading` | Start reading | ಓದಲು ಪ್ರಾರಂಭಿಸಿ |  |
| `reader.goToNumber` | Go to number | ಸಂಖ್ಯೆಗೆ ಹೋಗಿ | Field where the reader types a section number. |
| `reader.go` | Go | ಹೋಗಿ |  |
| `reader.nowReading` | Now reading | ಈಗ ಓದುತ್ತಿರುವುದು |  |
| `reader.typeWord` | Type a word | ಒಂದು ಪದ ಟೈಪ್ ಮಾಡಿ |  |
| `reader.closeSearch` | Close search | ಹುಡುಕಾಟ ಮುಚ್ಚಿ |  |
| `reader.noMatches` | No matches found. | ಯಾವುದೂ ಸಿಗಲಿಲ್ಲ. |  |
| `reader.matches.one` | {n} match | {n} ಕಡೆ ಸಿಕ್ಕಿದೆ | UNSURE: "{n} ಕಡೆ ಸಿಕ್ಕಿದೆ" = found in {n} places. |
| `reader.matches.other` | {n} matches | {n} ಕಡೆ ಸಿಕ್ಕಿದೆ |  |
| `reader.ofN` | of {n} | / {n} |  |
| `reader.pillSr` | {place}, {title}. Open contents | {place}, {title}. ವಿಷಯಸೂಚಿ ತೆರೆಯಿರಿ |  |
| `reader.pillSrNum` | {place} of {last}, {title}. Open contents | {last} ರಲ್ಲಿ {place}, {title}. ವಿಷಯಸೂಚಿ ತೆರೆಯಿರಿ |  |
| `reader.scrollBook` | Scroll through the book | ಪುಸ್ತಕದಲ್ಲಿ ಸ್ಕ್ರಾಲ್ ಮಾಡಿ |  |
| `reader.sectionN` | Section {n} | ವಿಭಾಗ {n} |  |

## Contact

| Key | English | Kannada | Note |
|---|---|---|---|
| `contact.stay` | Stay connected with Guruji. | ಗುರೂಜಿಯವರೊಂದಿಗೆ ಸಂಪರ್ಕದಲ್ಲಿರಿ. |  |
| `contact.tap` | Tap to contact | ಸಂಪರ್ಕಿಸಲು ಒತ್ತಿ |  |
| `contact.tapSub` | Call · WhatsApp · Directions to Gurunivasa | ಕರೆ · WhatsApp · ಗುರುನಿವಾಸಕ್ಕೆ ದಾರಿ |  |
| `contact.call` | Call {phone} | {phone} ಗೆ ಕರೆ ಮಾಡಿ |  |
| `contact.whatsapp` | WhatsApp channel | WhatsApp ಚಾನೆಲ್ |  |
| `contact.directionsTo` | Directions to {title} in Google Maps | Google Maps ನಲ್ಲಿ {title} ಗೆ ದಾರಿ |  |
| `contact.visit` | Visit us | ನಮ್ಮನ್ನು ಭೇಟಿ ಮಾಡಿ | UNSURE: "ನಮ್ಮನ್ನು ಭೇಟಿ ಮಾಡಿ". |
| `contact.openMaps` | Open in Maps | Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ |  |
| `contact.bus` | Bus to the Ashrama | ಆಶ್ರಮಕ್ಕೆ ಬಸ್ | Heading above the bus route paragraph (which is already Kannada). |
| `contact.online` | Online | ಆನ್‌ಲೈನ್ | Heading for website and social media links. |
| `contact.email` | Email us | ಇಮೇಲ್ ಮಾಡಿ |  |
| `contact.loc.gurunivasa` | Gurunivasa | ಗುರುನಿವಾಸ |  |
| `contact.loc.ashrama` | Shree Venkatarjuna Dhyana Mandira (Ashrama) | ಶ್ರೀ ವೇಂಕಟಾರ್ಜುನ ಧ್ಯಾನ ಮಂದಿರ (ಆಶ್ರಮ) | UNSURE: spelling of the temple name in Kannada. |
| `contact.loc.ashramaAddress` | Shree Venkatarjuna Dhyana Mandira, Ranganathapur, Harohalli (J), Karnataka 570028 | ಶ್ರೀ ವೇಂಕಟಾರ್ಜುನ ಧ್ಯಾನ ಮಂದಿರ, ರಂಗನಾಥಪುರ, ಹಾರೋಹಳ್ಳಿ (ಜೆ), ಕರ್ನಾಟಕ 570028 | Place names transliterated; please check the spelling of the village names. |
| `contact.social.website` | Website | ವೆಬ್‌ಸೈಟ್ |  |
| `contact.callShort` | Call | ಕರೆ |  |
| `contact.whatsappShort` | WhatsApp | WhatsApp |  |
| `contact.channel` | Channel | ಚಾನೆಲ್ |  |
| `contact.directionsShort` | Directions | ದಾರಿ |  |
| `contact.donate` | Donate | ದೇಣಿಗೆ |  |
| `contact.linkError` | Could not open that link. | ಆ ಲಿಂಕ್ ತೆರೆಯಲಾಗಲಿಲ್ಲ. |  |

## Gallery

| Key | English | Kannada | Note |
|---|---|---|---|
| `gallery.loading` | Loading photos | ಫೋಟೋಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ |  |
| `gallery.error` | Could not load the photos. Please check your internet connection. | ಫೋಟೋಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ. |  |
| `gallery.emptyTitle` | No photos yet | ಇನ್ನೂ ಫೋಟೋಗಳಿಲ್ಲ |  |
| `gallery.emptyMessage` | Photos will appear here soon. | ಫೋಟೋಗಳು ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. |  |
| `gallery.open` | Open photo {i} of {n} | ಫೋಟೋ {i} / {n} ತೆರೆಯಿರಿ |  |
| `gallery.openCaption` | Open photo {i} of {n}: {caption} | ಫೋಟೋ {i} / {n} ತೆರೆಯಿರಿ: {caption} |  |
| `gallery.alt` | Guruji, photo {n} | ಗುರೂಜಿ, ಫೋಟೋ {n} |  |
| `gallery.viewerTitle` | Guruji | ಗುರೂಜಿ | Screen-reader name of the photo viewer. |
| `gallery.errorTitle` | Could not load the photos | ಫೋಟೋಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ |  |
| `gallery.errorText` | Please check your internet connection and try again. | ದಯವಿಟ್ಟು ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. |  |
| `gallery.offlineSaved` | You are offline. Showing the photos saved earlier. | ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ಮೊದಲು ಉಳಿಸಿದ ಫೋಟೋಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ. |  |
| `gallery.offlineApp` | You are offline. Showing the photos in the app. | ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ಆ್ಯಪ್‌ನಲ್ಲಿರುವ ಫೋಟೋಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ. |  |
| `gallery.closePhoto` | Close photo | ಫೋಟೋ ಮುಚ್ಚಿ |  |

## donate

| Key | English | Kannada | Note |
|---|---|---|---|
| `donate.support` | Support our programs and services | ನಮ್ಮ ಕಾರ್ಯಕ್ರಮ ಮತ್ತು ಸೇವೆಗಳಿಗೆ ಬೆಂಬಲ ನೀಡಿ |  |
| `donate.scan` | Scan to Pay / Scan QR Code | ಪಾವತಿಸಲು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ |  |
| `donate.viaUpi` | Donate via UPI | UPI ಮೂಲಕ ದೇಣಿಗೆ ನೀಡಿ |  |
| `donate.enterAmount` | Enter amount | ಮೊತ್ತ ನಮೂದಿಸಿ |  |
| `donate.amountRequired` | Please enter an amount | ದಯವಿಟ್ಟು ಮೊತ್ತ ನಮೂದಿಸಿ |  |
| `donate.amountInvalid` | Please enter a valid amount greater than ₹0 | ₹0 ಗಿಂತ ಹೆಚ್ಚಿನ ಸರಿಯಾದ ಮೊತ್ತ ನಮೂದಿಸಿ |  |
| `donate.viaUpiApp` | Donate via UPI App | UPI ಆ್ಯಪ್ ಮೂಲಕ ದೇಣಿಗೆ ನೀಡಿ |  |
| `donate.noUpi` | No UPI apps found. Please scan the QR code or use Bank Transfer details. | UPI ಆ್ಯಪ್ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ ವಿವರ ಬಳಸಿ. |  |
| `donate.bank` | Direct Bank Transfer | ನೇರ ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ |  |
| `donate.account` | Account Number | ಖಾತೆ ಸಂಖ್ಯೆ |  |
| `donate.ifsc` | IFSC Code | IFSC ಕೋಡ್ |  |
| `donate.branch` | Branch | ಶಾಖೆ |  |
| `donate.upiId` | UPI ID | UPI ID |  |

## net

| Key | English | Kannada | Note |
|---|---|---|---|
| `net.offline` | No internet connection | ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಇಲ್ಲ |  |
| `net.online` | Back online | ಮತ್ತೆ ಆನ್‌ಲೈನ್ |  |

## links

| Key | English | Kannada | Note |
|---|---|---|---|
| `links.opening` | Opening... | ತೆರೆಯಲಾಗುತ್ತಿದೆ... |  |

## push

| Key | English | Kannada | Note |
|---|---|---|---|
| `push.title` | Get notified about programmes and announcements | ಕಾರ್ಯಕ್ರಮ ಮತ್ತು ಪ್ರಕಟಣೆಗಳ ಬಗ್ಗೆ ನೋಟಿಫಿಕೇಶನ್ ಪಡೆಯಿರಿ |  |
| `push.text` | We will send a short notice when there is a new programme or announcement. You can turn this off any time in Settings. | ಹೊಸ ಕಾರ್ಯಕ್ರಮ ಅಥವಾ ಪ್ರಕಟಣೆ ಇದ್ದಾಗ ಚಿಕ್ಕ ಸೂಚನೆ ಕಳುಹಿಸುತ್ತೇವೆ. ಇದನ್ನು ಯಾವಾಗ ಬೇಕಾದರೂ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಆಫ್ ಮಾಡಬಹುದು. |  |
| `push.notNow` | Not now | ಈಗ ಬೇಡ |  |
| `push.off` | Notifications are off. You can turn them on in your phone settings. | ನೋಟಿಫಿಕೇಶನ್ ಆಫ್ ಆಗಿದೆ. ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಆನ್ ಮಾಡಬಹುದು. |  |
