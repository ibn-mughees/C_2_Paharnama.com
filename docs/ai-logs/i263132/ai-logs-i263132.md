# PaharNama Tour Company - Conversation Chat Log

**Project:** PaharNama Tour Company Website  
**Stack:** HTML, CSS, Vanilla JS, Bootstrap 5  

---

## 👤 User Request 1
> Create a website project for a tour company. Use HTML, CSS, Vanilla JS, and Bootstrap 5.  
> Create these files: index.html, pages/about.html, css/style.css, js/main.js.  
>  
> In style.css, set these brand colors and import the Montserrat font:  
> - Background: #f4f9fc  
> - Main Text: #4a5560  
> - Dark Blue (Footer/Headings): #12181d  
> - Sky Blue (Nav links): #20a7db  
> - Orange (Buttons): #e8833a  

### 🤖 Assistant
- Created project folder structure with `index.html`, `pages/about.html`, `css/style.css`, and `js/main.js`.
- Configured CSS variables in `:root` matching all specified brand colors.
- Imported Google Font Montserrat (`@import url(...)`).
- Setup Bootstrap 5 layout and interactive Vanilla JS script.

---

## 👤 User Request 2
> In pages/about.html, build the Header and Footer using Bootstrap.  
>  
> **Header:**  
> - Logo on the left (../images/logo-horizontal.png).  
> - Nav links in the middle (Home, About, Tour Packages, Locations, Transportation, Hotels, Gallery, Contact). Make "About" sky blue (#20a7db).  
> - Orange "Book Now" button on the right.  
>  
> **Footer:**  
> - Dark blue background (#12181d), white text.  
> - A zigzag border on the top edge.  
> - 4 columns of links (Explore, Destinations, Plan Your Trip, Contact).  
> - Square logo (../images/logo-square.png) and "© 2026 PaharNama" at the bottom.  

### 🤖 Assistant
- Extracted and created `images/logo-horizontal.png` and `images/logo-square.png`.
- Built Bootstrap 5 navbar with brand logo, centered links (with active sky-blue indicator on "About"), and the sunrise orange "Book Now" button.
- Built custom dark blue footer with SVG mountain zigzag top border, tagline, square logo, 4 link columns (Explore, Destinations, Plan Your Trip, Contact), and bottom copyright.

---

## 👤 User Request 3
> Add the main content to pages/about.html based on my prototype:  
> 1. Hero Section: Mountain background image with text "About Us - Northern Pakistan Tour Company" and "- Hunza Valley -".  
> 2. Stats Box: 3 boxes side-by-side showing "500+ Tours", "10k+ Travelers", "15+ Years".  
> 3. Our Story: Heading "Our Story" and two bullet points about being founded in 2010 and local team.  
> 4. Team: 3 cards with placeholders for photo, name (Guide, Founder, Photographer), and a short title.  
> 5. Why Us: Two boxes with a Star icon (Local Experts) and Shield icon (Safe & Reliable).  

### 🤖 Assistant
- Implemented mountain hero section with background and subtitle "- Hunza Valley -".
- Implemented elevated 3-column stats box (500+ Tours, 10k+ Travelers, 15+ Years).
- Implemented "Our Story" section with calendar & location bullet points (founded in 2010, local team).
- Created 3 team cards for Guide (Ali Raza), Founder (Karim Ahmed), and Photographer (Zainab Noor).
- Created "Why Us" section with Star icon (Local Experts) and Shield icon (Safe & Reliable).

---

## 👤 User Request 4
> In js/main.js, write a simple JavaScript code to make the numbers in the Stats boxes (500+, 10k+, 15+) count up from 0 when the user scrolls to them. Link this JS file at the bottom of pages/about.html.  

### 🤖 Assistant
- Added IntersectionObserver in `js/main.js` that counts numbers up smoothly using ease-out curve from 0 to 500+, 10k+, and 15+.
- Configured `data-target` and `data-suffix` on the stats HTML elements.
- Confirmed `../js/main.js` script tag inclusion before `</body>`.

---

## 👤 User Request 5
> Add CSS to style.css so the Stats boxes and Team cards stack vertically on mobile screens (under 768px). Also, make sure all images have alt text and links use ../ paths.  

### 🤖 Assistant
- Added `@media (max-width: 767.98px)` styles in `css/style.css` forcing stats boxes, team cards, and why-us cards to stack cleanly in vertical columns.
- Audited all image tags for descriptive `alt` text.
- Verified all relative paths inside `pages/about.html` use `../`.

---

## 👤 User Request 6
> why you have added the link of horizon tour company in the footer when i click home it opens the horizon tour website remove it  

### 🤖 Assistant
- Updated `index.html` completely to match PaharNama branding, horizontal logo, PaharNama navigation, and mountain zigzag dark-blue footer.
- Removed all Horizon references across the entire site.

---

## 👤 User Request 7
> also remove the image of the tour guides and tour packages links  

### 🤖 Assistant
- Removed stock photos from team cards; replaced them with clean circular icon avatars (Compass for Guide, Badge for Founder, Camera for Photographer).
- Removed all "Tour Packages" navigation and footer links from both `pages/about.html` and `index.html`.

---

## 👤 User Request 8
> remove this part from my web page which appears when i click on explore tours  

### 🤖 Assistant
- Completely removed the trending packages section (Hunza, Skardu, Chitral tour cards) and the "Explore Tours" button from `index.html`.
- Updated all remaining links to point cleanly to the About page and inquiry sections.

---

## 👤 User Request 9
> export the chat log AS WELL  

### 🤖 Assistant
- Created comprehensive `chat_log.md` in project root recording all prompts, specifications, and implemented code updates.
