from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle
import os

def generate_pdf():
    output_filename = "SmartMemos_Studio_Presentation.pdf"
    doc = SimpleDocTemplate(output_filename, pagesize=letter)
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontSize=28,
        textColor=colors.HexColor("#6366f1"),
        spaceAfter=30,
        alignment=1
    )
    
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Heading2'],
        fontSize=18,
        textColor=colors.HexColor("#4b5563"),
        spaceAfter=12
    )

    body_style = styles['BodyText']
    body_style.fontSize = 12
    body_style.leading = 16

    content = []

    # Title Slide
    content.append(Spacer(1, 100))
    content.append(Paragraph("Smart Memos Studio", title_style))
    content.append(Paragraph("Your Voice, Amplified.", ParagraphStyle('Centered', parent=styles['Normal'], alignment=1, fontSize=16, textColor=colors.grey)))
    
    # Try to add the cover image if it exists
    img_path = "/Users/osvaldo/.gemini/antigravity/brain/5708b726-3c40-42fb-b77c-25fbeb46b698/smart_memos_pitch_deck_cover_1772183773520.png"
    if os.path.exists(img_path):
        content.append(Spacer(1, 40))
        img = Image(img_path, width=400, height=400)
        content.append(img)
    
    content.append(Spacer(1, 500)) # Force page break essentially or just a big spacer

    # Slide 1: The Vision
    content.append(Paragraph("1. The Vision", subtitle_style))
    content.append(Paragraph("Smart Memos Studio is the ultimate bridge between a spontaneous musical idea and a polished arrangement. By using the human voice as the primary interface, we empower creators to compose music without needing complex DAW knowledge or instrumental skills.", body_style))
    content.append(Spacer(1, 20))

    # Slide 2: The Core Problem
    content.append(Paragraph("2. The Core Problem", subtitle_style))
    content.append(Paragraph("Most people have musical ideas while humming or whistling, but the transition to a professional-sounding track is gated by complexity, inaccuracy, and friction.", body_style))
    content.append(Paragraph("- <b>Complexity:</b> Professional music software has a steep learning curve.", body_style))
    content.append(Paragraph("- <b>Accuracy:</b> Capturing nuances of pitch and rhythm manually is tedious.", body_style))
    content.append(Paragraph("- <b>Friction:</b> By the time you set up equipment, inspiration is gone.", body_style))
    content.append(Spacer(1, 20))

    # Slide 3: The Smart Memos Solution
    content.append(Paragraph("3. The Smart Memos Solution", subtitle_style))
    content.append(Paragraph("<b>Intelligent Capture:</b> High-fidelity recording and pitch analysis.", body_style))
    content.append(Paragraph("<b>AI Melody Cleaning:</b> Leveraging Claude, Gemini, and OpenAI for sOTA cleanup.", body_style))
    content.append(Paragraph("<b>Instrument Transformation:</b> Turn humming into any instrument (Synth, Bass, Piano).", body_style))
    content.append(Paragraph("<b>Auto-Accompaniment:</b> Generates drum patterns and bass lines automatically.", body_style))
    content.append(Spacer(1, 20))

    # Slide 4: Key Features Table
    content.append(Paragraph("4. Key Features", subtitle_style))
    data = [
        ['Feature', 'Description', 'Benefit'],
        ['Hum-to-MIDI', 'Real-time pitch extraction', 'Digital representation'],
        ['Multi-AI Engine', 'Claude, Gemini, or OpenAI', 'Musical reasoning'],
        ['Chord Detection', 'Automatic harmonic analysis', 'Ready arrangements'],
        ['Cloud Sync', 'Google Drive integration', 'Work anywhere safely']
    ]
    t = Table(data, colWidths=[100, 180, 150])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#6366f1")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0,0), (-1,-1), 0.5, colors.grey)
    ]))
    content.append(t)
    content.append(Spacer(1, 20))

    # Slide 5: Tech Stack
    content.append(Paragraph("5. Technology Stack", subtitle_style))
    content.append(Paragraph("- <b>Frontend:</b> React + Vite + Tailwind CSS.", body_style))
    content.append(Paragraph("- <b>Audio Engine:</b> Tone.js + Meyda.", body_style))
    content.append(Paragraph("- <b>AI Service:</b> SOTA LLM Integration.", body_style))
    content.append(Paragraph("- <b>Cloud:</b> Google Drive API.", body_style))

    # Footer
    content.append(Spacer(1, 60))
    content.append(Paragraph("Turn your hums into hits.", ParagraphStyle('Italic', parent=styles['Normal'], alignment=1, fontName='Helvetica-Oblique')))

    doc.build(content)
    print(f"PDF generated: {output_filename}")

if __name__ == "__main__":
    generate_pdf()
