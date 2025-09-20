import type { PortfolioData } from "@/components/portfolio-templates"

export interface ExportOptions {
  format: "markdown" | "html" | "pdf" | "json"
  theme: "modern" | "classic" | "minimal" | "glassmorphism" | "neon"
  includeStyles: boolean
}

export const exportPortfolio = (content: string, portfolioData: PortfolioData, options: ExportOptions): void => {
  switch (options.format) {
    case "markdown":
      downloadMarkdown(content, portfolioData)
      break
    case "html":
      downloadHTML(content, portfolioData, options.theme)
      break
    case "json":
      downloadJSON(portfolioData)
      break
    default:
      downloadMarkdown(content, portfolioData)
  }
}

const downloadMarkdown = (content: string, portfolioData: PortfolioData): void => {
  const element = document.createElement("a")
  const file = new Blob([content], { type: "text/markdown" })
  element.href = URL.createObjectURL(file)
  element.download = `${portfolioData.name.replace(/\s+/g, "-").toLowerCase()}-portfolio.md`
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

const downloadHTML = (content: string, portfolioData: PortfolioData, theme: string): void => {
  const htmlContent = generateHTMLTemplate(content, portfolioData, theme)
  const element = document.createElement("a")
  const file = new Blob([htmlContent], { type: "text/html" })
  element.href = URL.createObjectURL(file)
  element.download = `${portfolioData.name.replace(/\s+/g, "-").toLowerCase()}-portfolio.html`
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

const downloadJSON = (portfolioData: PortfolioData): void => {
  const element = document.createElement("a")
  const file = new Blob([JSON.stringify(portfolioData, null, 2)], { type: "application/json" })
  element.href = URL.createObjectURL(file)
  element.download = `${portfolioData.name.replace(/\s+/g, "-").toLowerCase()}-data.json`
  document.body.appendChild(element)
  element.click()
  document.body.removeChild(element)
}

const generateHTMLTemplate = (content: string, portfolioData: PortfolioData, theme: string): string => {
  const styles = getThemeStyles(theme)

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${portfolioData.name} - Portfolio</title>
    <meta name="description" content="${portfolioData.summary}">
    <style>
        ${styles}
    </style>
</head>
<body>
    <div class="container">
        ${convertMarkdownToHTML(content)}
    </div>
    
    <script>
        // Add smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    </script>
</body>
</html>`
}

const getThemeStyles = (theme: string): string => {
  const baseStyles = `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      line-height: 1.7;
      color: #1a1a1a;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 2rem;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    
    .container {
      max-width: 950px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.98);
      border-radius: 32px;
      box-shadow: 
        0 50px 100px rgba(0, 0, 0, 0.15),
        0 0 0 1px rgba(255, 255, 255, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
      overflow: hidden;
      position: relative;
      backdrop-filter: blur(20px);
    }
    
    .container::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 12px;
      background: linear-gradient(90deg, 
        #667eea 0%, 
        #764ba2 20%, 
        #f093fb 40%, 
        #f5576c 60%, 
        #4facfe 80%, 
        #00f2fe 100%
      );
      background-size: 400% 100%;
      animation: gradientFlow 12s ease infinite;
      z-index: 10;
    }
    
    .container::after {
      content: '';
      position: absolute;
      top: 12px;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, transparent 0%, rgba(102, 126, 234, 0.3) 50%, transparent 100%);
    }
    
    @keyframes gradientFlow {
      0%, 100% { background-position: 0% 50%; }
      25% { background-position: 100% 50%; }
      50% { background-position: 0% 50%; }
      75% { background-position: 100% 50%; }
    }
    
    .content {
      padding: 5rem 4rem 4rem 4rem;
    }
    
    h1 {
      font-size: clamp(2.5rem, 6vw, 4.5rem);
      font-weight: 900;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 30%, #f093fb 70%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 1.5rem;
      line-height: 1.1;
      letter-spacing: -0.03em;
      text-align: center;
      position: relative;
      text-shadow: 0 4px 20px rgba(102, 126, 234, 0.2);
    }
    
    h1::after {
      content: '';
      position: absolute;
      bottom: -10px;
      left: 50%;
      transform: translateX(-50%);
      width: 120px;
      height: 4px;
      background: linear-gradient(90deg, #667eea, #764ba2);
      border-radius: 2px;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    
    h2 {
      font-size: clamp(1.2rem, 3vw, 2rem);
      color: #6b46c1;
      margin-bottom: 3rem;
      font-weight: 500;
      opacity: 0.9;
      text-align: center;
      letter-spacing: 0.8px;
      position: relative;
    }
    
    h3 {
      font-size: clamp(1.5rem, 4vw, 2.5rem);
      color: #1f2937;
      margin: 4rem 0 2.5rem 0;
      font-weight: 800;
      position: relative;
      padding-left: 2rem;
      letter-spacing: -0.02em;
    }
    
    h3::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 8px;
      height: 80%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 4px;
      box-shadow: 0 4px 16px rgba(102, 126, 234, 0.4);
    }
    
    h3::after {
      content: '';
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 4px;
      height: 60%;
      background: rgba(102, 126, 234, 0.3);
      border-radius: 2px;
    }
    
    p {
      margin-bottom: 1.8rem;
      font-size: 1.15rem;
      line-height: 1.8;
      color: #374151;
      font-weight: 400;
      letter-spacing: 0.01em;
    }
    
    strong {
      font-weight: 700;
      color: #1f2937;
      font-size: 1.15rem;
    }
    
    ul {
      margin: 2rem 0 2.5rem 0;
      padding-left: 0;
      list-style: none;
    }
    
    li {
      margin-bottom: 1.2rem;
      padding-left: 3rem;
      position: relative;
      line-height: 1.8;
      color: #374151;
      font-size: 1.1rem;
      transition: all 0.3s ease;
    }
    
    li::before {
      content: '';
      position: absolute;
      left: 1rem;
      top: 0.8rem;
      width: 8px;
      height: 8px;
      background: linear-gradient(45deg, #667eea, #764ba2);
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
    }
    
    li::after {
      content: '';
      position: absolute;
      left: 1.25rem;
      top: 1.05rem;
      width: 3px;
      height: 3px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 50%;
    }
    
    li:hover {
      color: #1f2937;
      transform: translateX(5px);
    }
    
    .experience-item {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.03) 0%, rgba(118, 75, 162, 0.03) 100%);
      border-radius: 24px;
      padding: 3rem;
      margin-bottom: 3rem;
      border: 1px solid rgba(102, 126, 234, 0.15);
      border-left: 8px solid transparent;
      border-image: linear-gradient(135deg, #667eea, #764ba2) 1;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      box-shadow: 
        0 10px 40px rgba(102, 126, 234, 0.08),
        0 0 0 1px rgba(102, 126, 234, 0.05);
    }
    
    .experience-item:hover {
      transform: translateY(-8px) scale(1.01);
      box-shadow: 
        0 30px 60px rgba(102, 126, 234, 0.2),
        0 0 0 1px rgba(102, 126, 234, 0.1);
      border-left-color: #f093fb;
    }
    
    .experience-item::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -30%;
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, rgba(102, 126, 234, 0.06) 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
      transition: all 0.5s ease;
    }
    
    .experience-item:hover::before {
      transform: scale(1.2);
      opacity: 0.8;
    }
    
    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 2.5rem;
      margin: 4rem 0;
    }
    
    .skill-category {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
      color: white;
      padding: 2.5rem;
      border-radius: 24px;
      text-align: center;
      box-shadow: 
        0 20px 50px rgba(102, 126, 234, 0.3),
        0 0 0 1px rgba(255, 255, 255, 0.1);
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }
    
    .skill-category:hover {
      transform: translateY(-10px) scale(1.03);
      box-shadow: 
        0 30px 70px rgba(102, 126, 234, 0.4),
        0 0 0 1px rgba(255, 255, 255, 0.2);
    }
    
    .skill-category::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, 
        rgba(255,255,255,0.15) 0%, 
        rgba(255,255,255,0.05) 50%,
        rgba(255,255,255,0.1) 100%
      );
      pointer-events: none;
    }
    
    .skill-category::after {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: conic-gradient(from 0deg, transparent, rgba(255,255,255,0.1), transparent);
      border-radius: 50%;
      animation: rotate 20s linear infinite;
      pointer-events: none;
    }
    
    @keyframes rotate {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .skill-category h4 {
      font-size: 1.5rem;
      margin-bottom: 2rem;
      font-weight: 700;
      letter-spacing: 0.8px;
      position: relative;
      z-index: 1;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }
    
    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: center;
      position: relative;
      z-index: 1;
    }
    
    .skill-tag {
      background: rgba(255, 255, 255, 0.2);
      padding: 0.8rem 1.5rem;
      border-radius: 30px;
      font-size: 1rem;
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      font-weight: 600;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      position: relative;
      overflow: hidden;
    }
    
    .skill-tag::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      transition: left 0.6s ease;
    }
    
    .skill-tag:hover::before {
      left: 100%;
    }
    
    .skill-tag:hover {
      background: rgba(255, 255, 255, 0.35);
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
    }
    
    .contact-section {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      color: white;
      padding: 5rem 4rem;
      margin: 4rem -4rem -4rem -4rem;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    
    .contact-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="stars" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="15" cy="15" r="0.5" fill="rgba(255,255,255,0.05)"/></pattern></defs><rect width="100" height="100" fill="url(%23stars)"/></svg>');
      opacity: 0.8;
    }
    
    .contact-section::after {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 50%);
      animation: pulse 8s ease-in-out infinite;
    }
    
    @keyframes pulse {
      0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.5; }
      50% { transform: scale(1.1) rotate(180deg); opacity: 0.8; }
    }
    
    .contact-section h3 {
      color: white;
      margin-bottom: 2rem;
      font-size: 2.8rem;
      position: relative;
      z-index: 1;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    }
    
    .contact-section h3::before {
      background: linear-gradient(135deg, #667eea, #764ba2);
      box-shadow: 0 0 20px rgba(102, 126, 234, 0.6);
    }
    
    .contact-section p {
      font-size: 1.4rem;
      opacity: 0.95;
      margin-bottom: 3rem;
      position: relative;
      z-index: 1;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
    }
    
    .contact-links {
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin-top: 3rem;
      flex-wrap: wrap;
      position: relative;
      z-index: 1;
    }
    
    .contact-link {
      color: #ffffff;
      text-decoration: none;
      padding: 1.2rem 2.5rem;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 50px;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      backdrop-filter: blur(30px);
      border: 2px solid rgba(255, 255, 255, 0.2);
      font-weight: 700;
      font-size: 1.1rem;
      position: relative;
      overflow: hidden;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }
    
    .contact-link::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
      transition: left 0.8s ease;
    }
    
    .contact-link:hover::before {
      left: 100%;
    }
    
    .contact-link:hover {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.9), rgba(118, 75, 162, 0.9));
      transform: translateY(-5px) scale(1.05);
      box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
      border-color: rgba(255, 255, 255, 0.4);
    }
    
    .hero-section {
      text-align: center;
      padding: 5rem 0;
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
      margin: -5rem -4rem 5rem -4rem;
      position: relative;
      overflow: hidden;
    }
    
    .hero-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(ellipse at center, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.05) 40%, transparent 70%);
    }
    
    .hero-section::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%);
      border-radius: 50%;
      animation: float 6s ease-in-out infinite;
    }
    
    @keyframes float {
      0%, 100% { transform: translate(-50%, -50%) scale(1); }
      50% { transform: translate(-50%, -50%) scale(1.1); }
    }
    
    @media (max-width: 768px) {
      body {
        padding: 1rem;
      }
      
      .content {
        padding: 3rem 2rem;
      }
      
      h1 {
        font-size: 2.5rem;
        margin-bottom: 1rem;
      }
      
      h3 {
        padding-left: 1.5rem;
        margin: 3rem 0 2rem 0;
      }
      
      .experience-item {
        padding: 2rem;
        margin-bottom: 2rem;
      }
      
      .skills-grid {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
      
      .skill-category {
        padding: 2rem;
      }
      
      .contact-links {
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;
      }
      
      .contact-section {
        margin: 3rem -2rem -3rem -2rem;
        padding: 4rem 2rem;
      }
      
      .hero-section {
        margin: -3rem -2rem 4rem -2rem;
        padding: 4rem 1rem;
      }
    }
    
    @media print {
      body {
        background: white;
        padding: 0;
      }
      
      .container {
        box-shadow: none;
        border-radius: 0;
      }
      
      .container::before,
      .container::after,
      .experience-item::before,
      .skill-category::after,
      .contact-section::before,
      .contact-section::after,
      .hero-section::after {
        display: none;
      }
      
      .contact-section {
        background: #f8f9fa;
        color: #2c3e50;
      }
      
      .experience-item:hover,
      .skill-category:hover,
      .contact-link:hover {
        transform: none;
        box-shadow: none;
      }
      
      h1, h2, h3 {
        color: #2c3e50;
        background: none;
        -webkit-text-fill-color: #2c3e50;
      }
    }
  `

  switch (theme) {
    case "modern":
      return (
        baseStyles +
        `
            body {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
            }
            
            .container {
                background: rgba(255, 255, 255, 0.98);
                backdrop-filter: blur(25px);
                border: 1px solid rgba(255, 255, 255, 0.3);
            }
            
            h1 {
                background: linear-gradient(135deg, #667eea, #764ba2, #f093fb);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
            }
            
            .experience-item {
                background: linear-gradient(135deg, rgba(102, 126, 234, 0.04) 0%, rgba(118, 75, 162, 0.04) 100%);
                border: 1px solid rgba(102, 126, 234, 0.15);
                backdrop-filter: blur(10px);
            }
        `
      )

    case "glassmorphism":
      return (
        baseStyles +
        `
            body {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 30%, #f093fb 70%, #f5576c 100%);
                background-attachment: fixed;
                background-size: 400% 400%;
                animation: gradientShift 15s ease infinite;
            }
            
            .container {
                background: rgba(255, 255, 255, 0.12);
                backdrop-filter: blur(40px);
                border: 2px solid rgba(255, 255, 255, 0.3);
                box-shadow: 
                    0 50px 100px rgba(0, 0, 0, 0.25),
                    inset 0 1px 0 rgba(255, 255, 255, 0.4);
            }
            
            .content {
                background: rgba(255, 255, 255, 0.08);
                backdrop-filter: blur(20px);
                border-radius: 20px;
                margin: 1.5rem;
                padding: 4rem;
                border: 1px solid rgba(255, 255, 255, 0.2);
            }
            
            h1 {
                color: white;
                text-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            }
            
            h2, h3 {
                color: rgba(255, 255, 255, 0.95);
                text-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
            }
            
            p, li, strong {
                color: rgba(255, 255, 255, 0.9);
                text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            }
            
            .experience-item {
                background: rgba(255, 255, 255, 0.15);
                backdrop-filter: blur(25px);
                border: 1px solid rgba(255, 255, 255, 0.25);
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
            }
            
            .skill-category {
                background: rgba(255, 255, 255, 0.2);
                backdrop-filter: blur(30px);
                border: 2px solid rgba(255, 255, 255, 0.35);
                color: white;
            }
            
            .contact-section {
                background: rgba(0, 0, 0, 0.3);
                backdrop-filter: blur(40px);
                border-top: 2px solid rgba(255, 255, 255, 0.3);
            }
        `
      )

    case "neon":
      return (
        baseStyles +
        `
            body {
                background: radial-gradient(circle at center, #0a0a0a 0%, #000000 100%);
                color: #ffffff;
            }
            
            .container {
                background: linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%);
                border: 3px solid #00ffff;
                box-shadow: 
                    0 0 60px rgba(0, 255, 255, 0.4), 
                    inset 0 0 60px rgba(0, 255, 255, 0.1),
                    0 0 0 1px rgba(0, 255, 255, 0.2);
            }
            
            .container::before {
                background: linear-gradient(90deg, #00ffff, #ff00ff, #ffff00, #00ff00, #00ffff);
                height: 6px;
                box-shadow: 0 0 30px rgba(0, 255, 255, 1);
                animation: neonFlow 3s linear infinite;
            }
            
            @keyframes neonFlow {
                0% { box-shadow: 0 0 30px #00ffff, 0 0 60px #00ffff; }
                25% { box-shadow: 0 0 30px #ff00ff, 0 0 60px #ff00ff; }
                50% { box-shadow: 0 0 30px #ffff00, 0 0 60px #ffff00; }
                75% { box-shadow: 0 0 30px #00ff00, 0 0 60px #00ff00; }
                100% { box-shadow: 0 0 30px #00ffff, 0 0 60px #00ffff; }
            }
            
            h1 {
                color: #00ffff;
                text-shadow: 
                    0 0 20px #00ffff, 
                    0 0 40px #00ffff, 
                    0 0 60px #00ffff,
                    0 0 80px #00ffff;
                animation: neonPulse 2.5s ease-in-out infinite alternate;
            }
            
            @keyframes neonPulse {
                from { 
                    text-shadow: 
                        0 0 20px #00ffff, 
                        0 0 40px #00ffff, 
                        0 0 60px #00ffff,
                        0 0 80px #00ffff;
                }
                to { 
                    text-shadow: 
                        0 0 10px #00ffff, 
                        0 0 20px #00ffff, 
                        0 0 30px #00ffff,
                        0 0 40px #00ffff;
                }
            }
            
            h2 {
                color: #ff00ff;
                text-shadow: 0 0 20px #ff00ff, 0 0 40px #ff00ff;
            }
            
            h3 {
                color: #ffff00;
                text-shadow: 0 0 20px #ffff00, 0 0 40px #ffff00;
            }
            
            h3::before {
                background: linear-gradient(135deg, #00ffff, #ff00ff);
                box-shadow: 0 0 20px rgba(0, 255, 255, 1);
            }
            
            p, li {
                color: #e0e0e0;
                text-shadow: 0 0 5px rgba(255, 255, 255, 0.3);
            }
            
            .experience-item {
                background: linear-gradient(135deg, rgba(0, 255, 255, 0.1), rgba(255, 0, 255, 0.05));
                border: 2px solid #00ffff;
                box-shadow: 
                    0 0 40px rgba(0, 255, 255, 0.3),
                    inset 0 0 40px rgba(0, 255, 255, 0.05);
            }
            
            .experience-item:hover {
                box-shadow: 
                    0 0 60px rgba(255, 0, 255, 0.5),
                    inset 0 0 60px rgba(255, 0, 255, 0.1);
                border-color: #ff00ff;
            }
            
            .skill-category {
                background: linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(255, 0, 255, 0.2));
                border: 2px solid #00ffff;
                box-shadow: 0 0 40px rgba(0, 255, 255, 0.4);
            }
            
            .skill-category:hover {
                box-shadow: 0 0 60px rgba(255, 255, 0, 0.6);
                border-color: #ffff00;
            }
            
            .skill-tag {
                background: rgba(255, 255, 0, 0.2);
                border: 1px solid #ffff00;
                color: #ffff00;
                text-shadow: 0 0 10px #ffff00;
                box-shadow: 0 0 15px rgba(255, 255, 0, 0.3);
            }
            
            .skill-tag:hover {
                background: rgba(0, 255, 0, 0.3);
                border-color: #00ff00;
                color: #00ff00;
                text-shadow: 0 0 15px #00ff00;
                box-shadow: 0 0 25px rgba(0, 255, 0, 0.5);
            }
            
            .contact-section {
                background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(26, 26, 46, 0.9));
                border-top: 3px solid #00ff00;
                box-shadow: 0 0 50px rgba(0, 255, 0, 0.4);
            }
            
            .contact-link {
                border: 2px solid #00ff00;
                color: #00ff00;
                text-shadow: 0 0 15px #00ff00;
                box-shadow: 0 0 25px rgba(0, 255, 0, 0.3);
            }
            
            .contact-link:hover {
                background: rgba(0, 255, 0, 0.2);
                box-shadow: 0 0 50px rgba(0, 255, 0, 0.6);
                text-shadow: 0 0 20px #00ff00;
            }
        `
      )

    case "classic":
      return (
        baseStyles +
        `
            body {
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                color: #2c3e50;
                font-family: 'Playfair Display', 'Georgia', serif;
            }
            
            .container {
                background: #ffffff;
                border: 3px solid #dee2e6;
                box-shadow: 
                    0 25px 60px rgba(0,0,0,0.12),
                    0 0 0 1px rgba(52, 152, 219, 0.1);
                border-radius: 16px;
            }
            
            .container::before {
                background: linear-gradient(90deg, #3498db, #2c3e50, #e74c3c, #f39c12);
                height: 8px;
            }
            
            h1 {
                color: #2c3e50;
                font-size: clamp(2.8rem, 6vw, 4rem);
                text-align: center;
                margin-bottom: 1.5rem;
                padding-bottom: 1.5rem;
                border-bottom: 4px solid #3498db;
                font-family: 'Playfair Display', 'Georgia', serif;
                font-weight: 700;
                position: relative;
            }
            
            h1::after {
                background: linear-gradient(90deg, transparent, #3498db, transparent);
                width: 200px;
            }
            
            h2 {
                color: #34495e;
                font-size: 2.2rem;
                margin-top: 3.5rem;
                margin-bottom: 2rem;
                text-transform: uppercase;
                letter-spacing: 3px;
                font-weight: 600;
                font-family: 'Playfair Display', 'Georgia', serif;
                position: relative;
            }
            
            h2::after {
                content: '';
                position: absolute;
                bottom: -8px;
                left: 50%;
                transform: translateX(-50%);
                width: 80px;
                height: 3px;
                background: #e74c3c;
            }
            
            h3 {
                color: #3498db;
                font-size: 2rem;
                margin-top: 2.5rem;
                font-family: 'Playfair Display', 'Georgia', serif;
                font-weight: 600;
            }
            
            h3::before {
                background: linear-gradient(135deg, #3498db, #2c3e50);
                width: 6px;
            }
            
            .experience-item {
                background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
                border: 2px solid #dee2e6;
                border-left: 6px solid #3498db;
                box-shadow: 0 8px 25px rgba(52, 152, 219, 0.1);
            }
            
            .experience-item:hover {
                border-left-color: #e74c3c;
                box-shadow: 0 15px 40px rgba(52, 152, 219, 0.15);
            }
            
            .skill-category {
                background: linear-gradient(135deg, #3498db, #2c3e50);
                border-radius: 16px;
            }
            
            .contact-section {
                background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
            }
        `
      )

    case "minimal":
      return (
        baseStyles +
        `
            body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: #fefefe;
                color: #333333;
                line-height: 1.8;
                padding: 2rem;
                font-weight: 300;
            }
            
            .container {
                max-width: 800px;
                background: transparent;
                box-shadow: none;
                border-radius: 0;
                border: none;
            }
            
            .container::before,
            .container::after {
                display: none;
            }
            
            .content {
                padding: 3rem 0;
            }
            
            h1 {
                font-size: clamp(2.5rem, 5vw, 3.5rem);
                font-weight: 200;
                color: #1a1a1a;
                margin-bottom: 1rem;
                text-align: center;
                border-bottom: 1px solid #e8e8e8;
                padding-bottom: 2rem;
                background: none;
                -webkit-text-fill-color: #1a1a1a;
                letter-spacing: -0.02em;
            }
            
            h1::after {
                display: none;
            }
            
            h2 {
                font-size: 1.8rem;
                font-weight: 300;
                color: #555555;
                margin-top: 4rem;
                margin-bottom: 2rem;
                text-transform: none;
                letter-spacing: 0;
                text-align: left;
                position: relative;
            }
            
            h2::after {
                display: none;
            }
            
            h3 {
                font-size: 1.4rem;
                font-weight: 400;
                color: #2a2a2a;
                margin-top: 3rem;
                padding-left: 0;
                position: relative;
            }
            
            h3::before,
            h3::after {
                display: none;
            }
            
            h3::after {
                content: '';
                position: absolute;
                bottom: -8px;
                left: 0;
                width: 40px;
                height: 2px;
                background: #cccccc;
            }
            
            p {
                margin-bottom: 1.8rem;
                font-size: 1.1rem;
                color: #444444;
                font-weight: 300;
            }
            
            .experience-item {
                background: transparent;
                border: none;
                border-left: 3px solid #e0e0e0;
                border-radius: 0;
                padding: 2rem 0 2rem 2.5rem;
                box-shadow: none;
                margin-bottom: 2.5rem;
            }
            
            .experience-item:hover {
                transform: none;
                box-shadow: none;
                border-left-color: #999999;
            }
            
            .experience-item::before {
                display: none;
            }
            
            .skill-category {
                background: #f7f7f7;
                color: #444444;
                border-radius: 8px;
                box-shadow: none;
                border: 1px solid #e8e8e8;
                padding: 2rem;
            }
            
            .skill-category:hover {
                transform: none;
                box-shadow: none;
                background: #f0f0f0;
            }
            
            .skill-category::before,
            .skill-category::after {
                display: none;
            }
            
            .skill-tag {
                background: #ffffff;
                color: #666666;
                border: 1px solid #dddddd;
                font-weight: 400;
                text-shadow: none;
            }
            
            .skill-tag::before {
                display: none;
            }
            
            .skill-tag:hover {
                background: #f5f5f5;
                transform: none;
                box-shadow: none;
                border-color: #bbbbbb;
            }
            
            .contact-section {
                background: #f9f9f9;
                color: #444444;
                border-top: 1px solid #e8e8e8;
                margin: 3rem 0 0 0;
                padding: 3rem 0;
            }
            
            .contact-section::before,
            .contact-section::after {
                display: none;
            }
            
            .contact-section h3 {
                color: #2a2a2a;
                text-shadow: none;
            }
            
            .contact-section h3::before {
                display: none;
            }
            
            .contact-section p {
                color: #555555;
                text-shadow: none;
            }
            
            .contact-link {
                color: #666666;
                border: 1px solid #cccccc;
                background: #ffffff;
                text-shadow: none;
                font-weight: 400;
            }
            
            .contact-link::before {
                display: none;
            }
            
            .contact-link:hover {
                background: #f5f5f5;
                transform: none;
                box-shadow: none;
                border-color: #999999;
                color: #333333;
            }
            
            .hero-section {
                background: transparent;
                margin: 0 0 3rem 0;
                padding: 3rem 0;
            }
            
            .hero-section::before,
            .hero-section::after {
                display: none;
            }
            
            li::before,
            li::after {
                display: none;
            }
            
            li {
                padding-left: 1.5rem;
                position: relative;
            }
            
            li::before {
                content: '—';
                position: absolute;
                left: 0;
                color: #999999;
                font-weight: normal;
                display: block;
            }
            
            li:hover {
                transform: none;
            }
        `
      )

    default:
      return baseStyles
  }
}

const convertMarkdownToHTML = (markdown: string): string => {
  const lines = markdown.split("\n")
  let html = ""
  let inList = false
  let currentSection = ""
  let inExperienceItem = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      if (inList) {
        html += "</ul>"
        inList = false
      }
      html += "<br>"
      continue
    }

    // Handle headers
    if (trimmed.startsWith("# ")) {
      if (inList) {
        html += "</ul>"
        inList = false
      }
      if (inExperienceItem) {
        html += "</div>"
        inExperienceItem = false
      }
      const title = trimmed.replace(/^# /, "").trim()
      html += `<div class="hero-section"><h1>${title}</h1>`
      currentSection = "hero"
      continue
    }

    if (trimmed.startsWith("## ")) {
      if (currentSection === "hero") {
        const subtitle = trimmed.replace(/^## /, "").trim()
        html += `<h2>${subtitle}</h2></div>`
        currentSection = ""
      } else {
        if (inList) {
          html += "</ul>"
          inList = false
        }
        if (inExperienceItem) {
          html += "</div>"
          inExperienceItem = false
        }
        const subtitle = trimmed.replace(/^## /, "").trim()
        html += `<h2>${subtitle}</h2>`
      }
      continue
    }

    if (trimmed.startsWith("### ")) {
      if (inList) {
        html += "</ul>"
        inList = false
      }
      if (inExperienceItem) {
        html += "</div>"
        inExperienceItem = false
      }
      const heading = trimmed.replace(/^### /, "").trim()
      html += `<h3>${heading}</h3>`
      currentSection = heading.toLowerCase()

      // Add skills grid container for skills section
      if (currentSection.includes("skill")) {
        html += '<div class="skills-grid">'
      }
      continue
    }

    // Handle horizontal rules (---)
    if (trimmed.startsWith("---")) {
      if (inList) {
        html += "</ul>"
        inList = false
      }
      if (inExperienceItem) {
        html += "</div>"
        inExperienceItem = false
      }
      continue // Skip the separator, we'll use CSS styling instead
    }

    // Handle experience entries (detect job titles)
    if (
      trimmed.startsWith("**") &&
      (trimmed.includes("|") || trimmed.includes("•")) &&
      (currentSection.includes("experience") || currentSection.includes("professional"))
    ) {
      if (inList) {
        html += "</ul>"
        inList = false
      }
      if (inExperienceItem) {
        html += "</div>"
      }

      const jobContent = trimmed.replace(/\*\*/g, "")

      // Handle different formats: "Title | Company" or "Title • Company"
      if (jobContent.includes("|")) {
        const parts = jobContent.split("|")
        if (parts.length >= 2) {
          const title = parts[0].trim()
          const company = parts[1].trim()
          html += `<div class="experience-item"><strong>${title} | ${company}</strong>`
          inExperienceItem = true
        }
      } else if (jobContent.includes("•")) {
        const parts = jobContent.split("•")
        if (parts.length >= 2) {
          const title = parts[0].trim()
          const company = parts[1].trim()
          html += `<div class="experience-item"><strong>${title} • ${company}</strong>`
          inExperienceItem = true
        }
      } else {
        html += `<div class="experience-item"><strong>${jobContent}</strong>`
        inExperienceItem = true
      }

      // Check if next line has duration/date info
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim()
        if (
          nextLine &&
          (nextLine.includes("2023") ||
            nextLine.includes("2022") ||
            nextLine.includes("2021") ||
            nextLine.includes("2020") ||
            nextLine.includes("Present") ||
            nextLine.startsWith("*"))
        ) {
          html += `<br><em>${nextLine.replace(/^\*|\*$/g, "")}</em>`
          i++ // Skip the next line since we processed it
        }
      }
      continue
    }

    // Handle skills section with categories
    if ((currentSection.includes("skill") || currentSection.includes("technologies")) && trimmed.includes(":")) {
      if (inList) {
        html += "</ul>"
        inList = false
      }

      const parts = trimmed.split(":")
      if (parts.length === 2) {
        const category = parts[0].replace(/\*\*/g, "").trim()
        const skills = parts[1].trim()

        if (!html.includes('<div class="skills-grid">')) {
          html += '<div class="skills-grid">'
        }

        html += `<div class="skill-category">
                   <h4>${category}</h4>
                   <div class="skill-tags">`

        // Split skills by comma and create tags
        const skillList = skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s)
        skillList.forEach((skill) => {
          html += `<span class="skill-tag">${skill}</span>`
        })

        html += `</div></div>`
        continue
      }
    }

    // Handle list items
    if (trimmed.startsWith("• ") || trimmed.startsWith("- ")) {
      if (!inList) {
        html += "<ul>"
        inList = true
      }
      const content = trimmed.replace(/^[•-]\s*/, "").trim()
      html += `<li>${processInlineFormatting(content)}</li>`
      continue
    }

    // Handle italic lines (duration/date information)
    if (trimmed.startsWith("*") && trimmed.endsWith("*") && !trimmed.includes("**")) {
      const content = trimmed.replace(/^\*|\*$/g, "").trim()
      html += `<p><em>${content}</em></p>`
      continue
    }

    // Handle project/education entries
    if (
      trimmed.startsWith("*") &&
      trimmed.endsWith("*") &&
      trimmed.includes("*") &&
      (currentSection.includes("project") || currentSection.includes("education"))
    ) {
      if (inList) {
        html += "</ul>"
        inList = false
      }
      const content = trimmed.replace(/^\*|\*$/g, "").trim()
      html += `<div class="experience-item"><strong>${content}</strong>`
      inExperienceItem = true
      continue
    }

    // Handle regular paragraphs
    if (inList) {
      html += "</ul>"
      inList = false
    }

    // Check if we're in an experience item and this might be closing it
    if ((trimmed.startsWith("**Technologies:**") || trimmed.startsWith("Technologies:")) && inExperienceItem) {
      const techContent = trimmed.replace(/^\*\*Technologies:\*\*\s*/, "").replace(/^Technologies:\s*/, "")
      html += `<p><strong>Technologies:</strong> ${techContent}</p></div>`
      inExperienceItem = false
      continue
    }

    // Regular paragraph
    const processedLine = processInlineFormatting(trimmed)
    if (processedLine) {
      html += `<p>${processedLine}</p>`
    }
  }

  // Clean up any open elements
  if (inList) {
    html += "</ul>"
  }
  if (inExperienceItem) {
    html += "</div>"
  }

  // Close skills grid if it was opened
  if (
    html.includes('<div class="skills-grid">') &&
    (currentSection.includes("skill") || currentSection.includes("technologies"))
  ) {
    html += "</div><!-- close skills-grid -->"
  }

  // Wrap contact section if detected
  if (html.includes("Let's Connect") || html.includes("Contact") || html.includes("📧") || html.includes("💼")) {
    // Find and wrap contact content - avoid duplication
    html = html.replace(/(### Let's Connect|### Contact)/g, '<div class="contact-section"><h3>Let\'s Connect</h3>')

    // Wrap standalone contact text
    html = html.replace(/(Ready to discuss your next project\?[^<]+)/g, "<p>$1</p>")

    // Close the contact section if it was opened
    if (html.includes("contact-section") && html.lastIndexOf("</div>") < html.lastIndexOf("contact-section")) {
      html += "</div>"
    }
  }

  return `<div class="content">${html}</div>`
}

const processInlineFormatting = (text: string): string => {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
}

export const generatePreviewHTML = (content: string, theme: string, portfolioData?: PortfolioData): string => {
  const styles = getThemeStyles(theme)
  const htmlContent = convertMarkdownToHTML(content)

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 1rem;">
      <style>${styles}</style>
      <div class="container">
        ${htmlContent}
      </div>
    </div>
  `
}

export const openHTMLPreviewInNewTab = (content: string, theme: string, portfolioData?: PortfolioData): void => {
  const styles = getThemeStyles(theme)
  const htmlContent = convertMarkdownToHTML(content)

  const fullHTMLContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${portfolioData?.name ? `${portfolioData.name} - Portfolio` : "Portfolio Preview"}</title>
    <meta name="description" content="${portfolioData?.summary || "Professional portfolio"}">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        ${styles}
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
    </style>
</head>
<body>
    <div class="container">
        ${htmlContent}
        
        <!-- Contact section if not already included -->
        ${
          !htmlContent.includes("contact-section")
            ? `
        <div class="contact-section">
            <h3>Let's Connect</h3>
            <p>Ready to discuss your next project? I'd love to hear from you!</p>
            <div class="contact-links">
                <a href="#" class="contact-link">✉️ Contact Me</a>
                <a href="#" class="contact-link">💼 LinkedIn</a>
                <a href="#" class="contact-link">🔗 GitHub</a>
            </div>
        </div>
        `
            : ""
        }
    </div>
    
    <script>
        // Add smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
        
        // Add print functionality
        document.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
                e.preventDefault();
                window.print();
            }
        });
        
        // Add scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);
        
        // Observe elements for animation
        document.querySelectorAll('.experience-item, .skill-category').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'all 0.6s ease';
            observer.observe(el);
        });
    </script>
</body>
</html>`

  // Create a new window/tab with the HTML content
  const newWindow = window.open("", "_blank")
  if (newWindow) {
    newWindow.document.write(fullHTMLContent)
    newWindow.document.close()

    // Set the title in the new window
    newWindow.document.title = portfolioData?.name ? `${portfolioData.name} - Portfolio` : "Portfolio Preview"
  } else {
    // Fallback: create a blob URL and open it
    const blob = new Blob([fullHTMLContent], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.target = "_blank"
    link.click()

    // Clean up the blob URL after a short delay
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}