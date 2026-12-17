# Sillon

Personal vinyl record app mirroring a user's Discogs collection and wantlist.

## Language

### Lists

**Collection**:
The records the user owns, as recorded in their Discogs collection.
_Avoid_: Library, shelf

**Copy**:
One physical record the user owns. The Collection holds copies, not releases: the same release can be owned several times, and removing from the Collection removes one specific copy.
_Avoid_: Instance, item

**Recent additions**:
The 10 Copies most recently added to the Collection. A live window, not a log: removing one lets the next most recent Copy slide in, so it always shows ten records unless the Collection holds fewer.
_Avoid_: Recently added list, latest

**Wantlist**:
The records the user wants to acquire, as recorded in their Discogs wantlist.
_Avoid_: Wishlist, wants

**Fulfilled want**:
A Wantlist entry whose exact Release now has a Copy in the Collection. Another Release of the same Master does not fulfil it. When adding to the Collection fulfils a want, Sillon suggests removing it from the Wantlist but never removes it on its own — the user may still want it (spare, trade, sealed copy).
_Avoid_: Owned want, completed want

**Random pick**:
One Copy drawn at random from the whole Collection, to answer "what do I play now?". Picking again draws a new one, never the same Copy twice in a row (unless the Collection holds only one). Shown whole or not at all: the record appears only once its Cover and the colour drawn from it are ready, never piecemeal. Wholeness covers the record's identity only: marketplace prices are secondary and may arrive after.
_Avoid_: Shuffle, surprise me

### Records

**Master**:
The abstract work — an album as labels and Discogs define it — grouping every pressing of it.
_Avoid_: Album group

**Release**:
One specific pressing of a Master (label, country, year, format). The Collection and Wantlist hold Releases. A Release may have no Master.
_Avoid_: Version, pressing, edition

**Main release**:
The Release Discogs designates as the canonical one for a Master. It decides what kind of record the Master is (compilation, live…); other Releases only fill in a missing album tag.
_Avoid_: Primary release, original pressing

**Owned Master**:
A Master with at least one of its Releases in the Collection, whichever pressing. Shown wherever Masters are listed (search results, Discography), so the user sees at a glance which albums they already have. Unlike a Fulfilled want, any Release counts.
_Avoid_: Owned album, in collection

**Wanted Master**:
A Master with at least one of its Releases on the Wantlist, whichever pressing.
_Avoid_: Wanted album, on wantlist

**Discography**:
The Masters an artist is credited on as main artist, newest first, including splits and collaborations whatever the credit order. Credit is decided by who the artist is, not by name: homonyms and other artists whose name contains this one ("Schöner Sterben Mit Heroin & Korn") are excluded. Excludes guest appearances, remixes and production credits. Best-effort for very prolific artists: it may be truncated.
_Avoid_: Releases, albums list

**Studio album**:
A Master in a Discography whose Main release is tagged as an album by Discogs, and isn't a compilation, live recording, box set or unofficial release. Soundtracks and scores count. An approximation: Discogs has no reliable "studio" flag, so an occasional wrong inclusion or exclusion is accepted.
_Avoid_: LP, full-length, official album

**EP**:
A Master in a Discography whose Main release is tagged as an EP by Discogs, and isn't an Unofficial release. Only the Main release's tags count, so a Master is never both a Studio album and an EP.
_Avoid_: Mini-album

**Compilation**:
A Master in a Discography whose Main release is tagged as a compilation by Discogs, and isn't an Unofficial release.
_Avoid_: Best-of, anthology

**Unofficial release**:
A record not sanctioned by the artist or their label (bootlegs, unlicensed pressings), as tagged by Discogs. Excluded from Studio albums, EPs and Compilations; only the full Discography shows them.
_Avoid_: Bootleg, pirate

**Cover**:
The HD artwork shown for a record, always from Deezer. Discogs images are never shown: they are community-uploaded, uneven in quality and per-Release. It belongs to the Master: every Release of a Master shows the same Cover, on every screen. A Release without a Master has its own Cover. Deezer artwork becomes the Cover only when it is clearly the same record — same title, and an artist credited on the record — whatever the script; when in doubt the record gets a House sleeve, since a wrong Cover passes one record off as another.
_Avoid_: Artwork, image, thumb

**House sleeve**:
A Cover Sillon generates when Deezer has no artwork for a record, typeset with the artist and title. A record that gets one shows it everywhere, lists and record screen alike. Like any Cover it belongs to the Master, so it is always the same for the same Master, and never shows Release details such as the catalogue number. Not shown while artwork is still loading.
_Avoid_: Placeholder, fallback cover, default art

**Vinyl colour**:
The colour and effect (splatter, marbled, split…) of a Release's discs, read from the free-text format note on Discogs, which has no colour field. It belongs to the Release, never to the Master: two Releases of one album share a Cover but each shows its own vinyl. Each disc has its own Vinyl colour when the notes tell them apart ("Disc 1: Red, Disc 2: Blue"); a disc the notes don't single out takes its format's overall colour. Where only one disc is shown (the Sleeve pull), the first disc stands for the Release. When the note names no colour Sillon recognises, the disc is black, vinyl's default colour. A best guess: an occasional wrong colour is accepted, since unlike a wrong Cover it never passes one record off as another.
_Avoid_: Variant, colourway, pressing colour

**Disc count**:
How many vinyl discs a Release holds: the quantities of all its vinyl formats added up. CDs, cassettes and other formats in the same Release don't count. Unknown quantity counts as one.
_Avoid_: LP count, number of records

**Record screen**:
The one screen a record opens into, wherever it is opened from — Home, Random pick, Collection, Wantlist, Search, a Stack. Every record looks the same on it; only its actions differ (Remove, Pick again, Add to Collection or Wantlist, Remove from Stack, Change release).
_Avoid_: Detail page, release sheet, record detail

### Scanning

**Stack**:
The records scanned in one go, waiting to be confirmed — mirrors the pile of sleeves in the user's hands. Scanning one record is a Stack of one. Confirming sends the whole Stack to one list (Collection, or Wantlist); records already in that list are left out unless the user includes them, since adding one again creates another Copy. A barcode already in the Stack is never added twice.
_Avoid_: Batch, haul, queue, tray

**Unresolved**:
A Stack record whose barcode matches several Releases (labels reuse barcodes across represses and colour variants). It stays out of the Stack's confirmed records until the user chooses the Release; Sillon never guesses, since the wrong Release means the wrong Vinyl colour, year and value.
_Avoid_: Ambiguous, pending, conflict

### Artists

**Artist picture**:
The photo shown for an artist in search results, from Discogs. The one Discogs image Sillon shows: an artist appears in one place only, so there is no other source to clash with.
_Avoid_: Avatar, artist thumb, artist cover

**Monogram**:
The artist's initials typeset in Sillon's style, shown when there is no Artist picture. At most two letters, from the first two words, skipping a leading article (The, Les, Die) and a Discogs disambiguator such as "(2)"; a name that starts with a digit, symbol or non-Latin script keeps its first character as written. Records get House sleeves, artists get Monograms — never the other way round.
_Avoid_: Initials, avatar placeholder

**Name variation**:
Another name an artist is credited under on some records ("t e l e p a t h", "KoЯn"), as listed by Discogs. A Name variation can be another artist's real name, so it identifies the artist only when the credit is marked as a variation.
_Avoid_: Alias (Discogs uses that for a different project by the same person), ANV

**Lead credit**:
The first artist credited on a record, as printed on it — Name variation included ("Nmesh" on "Nmesh And t e l e p a t h テレパシー能力者 – ロストエデンへのパス"). What Sillon looks a Cover up by, whichever screen asks, so a Master always resolves to the same Cover.
_Avoid_: Main artist, primary artist

### Sorting

**Sort key**:
The attribute a list is ordered by: `added`, `artist`, `title` or `year`.
_Avoid_: Sort field, sort by

**Sort order**:
The direction of a sort: ascending or descending.
_Avoid_: Direction

**Default order**:
The sort order a sort key starts with when chosen: descending for `added` and `year` (most recent first), ascending for `artist` and `title` (A→Z).

**Filter**:
A narrowing of the Collection or the Wantlist to the records matching an artist, a style, a Label, a Pressing decade or the year they were added to that list. One value per kind; filters of different kinds combine (Shoegaze pressed in the 1990s). Artists are matched the way Top artists counts them, so a filter from a Portrait entry always shows exactly the number of records that entry showed. A filtered list appears whole or not at all, never growing as records are read.
_Avoid_: Facet, refine, query, search (search finds records outside the user's lists)

### Metrics

**Portrait**:
A view of the Collection as a whole — who, what, when, how much — built from every Copy. Covers the Collection only, never the Wantlist. A figure that needs every Copy read appears only once all are read, never partial; figures Discogs gives whole (Estimated value, Record count) appear at once.
_Avoid_: Stats, Insights, Dashboard

**Top artists**:
The artists the Collection holds the most Copies of. Every main artist credited on a record counts, splits and collaborations included, so one Copy can count for several artists. Artists are told apart by who they are, not by name: Name variations count for the artist they stand for, homonyms stay apart. "Various" is not an artist. The ten artists with the most Copies, ties A→Z; an artist with a single Copy is never a top artist, so the list can hold fewer than ten.
_Avoid_: Favourite artists, most played

**Top styles**:
The Discogs styles (Shoegaze, Hard Bop, Deep House…) the Collection holds the most Copies of. A Copy counts once for each style it carries. Styles, not Discogs' broad genres (Rock, Electronic…), which say too little about a collection. The ten styles with the most Copies, ties A→Z.
_Avoid_: Top genres, favourite genres

**Label**:
The company a Release was issued by, as Discogs credits it. A Release can carry several; a Copy counts once for each distinct Label it carries, however many times Discogs lists it (one per catalogue number). Labels are told apart by Discogs name, disambiguator included, so homonym labels ("Warp", "Warp (2)") stay apart; the disambiguator is not shown. Self-release pseudo-labels ("Not On Label…") are not Labels: they never appear in Top labels or the Filter, though the Copy still counts for any real Label it carries.
_Avoid_: Imprint, publisher

**Top labels**:
The Labels the Collection holds the most Copies of. Ten at most, ties A→Z; a Label with a single Copy is never a top label, so the list can hold fewer than ten.
_Avoid_: Favourite labels

**Pressing decade**:
The decade a Copy's Release was pressed in, not when the music first came out: a 2016 reissue of a 1959 album counts in the 2010s. Copies whose Release has no year are left out and counted apart.
_Avoid_: Decade, era, release decade

**Additions by year**:
The Copies in the Collection grouped by the year they were added to Discogs — not when they were bought. Only Copies still in the Collection count, so it is not a history of the Collection: a removed Copy leaves no trace.
_Avoid_: Growth, purchases by year, collection history

**Leader**:
The entry of a Portrait chart — Top artists, Top styles, Top labels, Pressing decade, Additions by year — with the most Copies. Entries tied for the most all lead; when every entry ties, there is no Leader. A→Z order among tied artists or styles doesn't make the first one lead.
_Avoid_: Top, #1, winner, peak

**Estimated value**:
Discogs' marketplace-based estimate of what the Collection is worth, in the user's Discogs currency. Headline is the median; the minimum–maximum range is shown alongside to signal uncertainty. Not what the user paid.
_Avoid_: Collection value, worth, price

**Record count**:
The number of copies in a list — each owned copy counts once, even when the same release or album is owned several times. Matches the figure Discogs shows.
_Avoid_: Item count, size, total

**Discogs currency**:
The currency set on the user's Discogs account. Every money figure in Sillon is expressed in it; changing it in Sillon changes it on Discogs too. Sillon never converts between currencies.
_Avoid_: Display currency, preferred currency

### Marketplace

**Listing**:
One record offered for sale by a seller on the Discogs marketplace. Not a Copy: a Copy is owned by the user, a Listing belongs to someone else.
_Avoid_: Copy for sale, offer, stock

**Lowest price**:
The item price of the cheapest current Listing for a Release, in the Discogs currency. Excludes shipping, so it can understate what the record really costs.
_Avoid_: Starting price, from-price, cheapest

**Suggested price**:
Discogs' fair-price estimate for a Release in a given condition (Mint to Poor), in the Discogs currency. Unrelated to current Listings.
_Avoid_: Market value, estimate

### Sources

**Discogs attribution**:
The "Data provided by Discogs" line shown at the foot of each block of Discogs data (Collection, Wantlist, Recent additions, Random pick, Portrait, record screen, artist, search), linking to the discogs.com page holding that same data. One per block, never per record, never a single global line.
_Avoid_: Credit (that word means an artist credited on a record), source link
