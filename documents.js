/**
 * ============================================================================
 * LOCAL DOCUMENT REGISTRY — ELT 8214 Academic e-Portfolio
 * ============================================================================
 * HOW TO UPDATE OR ADD DOCUMENTS (No Backend / No Google Drive Required):
 *
 * 1. Convert PowerPoint (.ppt / .pptx) files to PDF first:
 *    PowerPoint -> File -> Save As (or Export) -> PDF (.pdf)
 *
 * 2. Place files in the organized local project folders:
 *    - Topic Presentations : assets/presentations/<filename>.pdf
 *    - Class & Workshop PDFs: assets/outputs/<filename>.pdf
 *    - Curriculum Vitae PDF : assets/cv/<filename>.pdf
 *    - Photos / Thumbnails  : assets/images/<filename>.jpg (or .png / .svg)
 *
 * 3. Update an existing entry below or add a new object to the list.
 *    Always use RELATIVE file paths (never external Drive links).
 * ============================================================================
 */

window.PORTFOLIO_DOCUMENTS = {
  /* --------------------------------------------------------------------------
     COMPONENT A: My Topic Presentations (PPTX converted to PDF + original PPTX)
     Displayed on: topic-presentations.html
     -------------------------------------------------------------------------- */
  topicPresentations: [
    {
      id: 'topic-01',
      tag: 'Topic 01',
      category: 'genres',
      categoryLabel: '21st Century Literary Genres',
      badgeClass: 'badge--mango',
      meta: '22 Slides · PDF Preview & Original PPTX',
      title: 'Manga Lesson Presentation',
      description:
        'A 22-slide semi-detailed lesson presentation on Manga as a 21st-century literary genre and tradition—covering historical, theoretical, aesthetic, and pedagogical foundations alongside multimodal classroom activities (Shiritori de Manga, Silent Panel Read, and Storyboard Sprint) and assessment rubrics.',
      pdfPath: 'assets/presentations/Manga_Lesson_Presentation.pdf',
      downloadPath: 'assets/presentations/Manga_Lesson_Presentation.pptx',
      downloadName: 'Manga_Lesson_Presentation.pptx',
      keywords: 'manga visual storytelling shiritori storyboard sprint 21st century literary genres lesson plan',
    },
    {
      id: 'topic-02',
      tag: 'Topic 02',
      category: 'theories',
      categoryLabel: 'Literary Criticism Theories',
      badgeClass: 'badge--green',
      meta: '18 Slides · PDF Preview & Original PPTX',
      title: 'Cultural Studies',
      description:
        'An 18-slide presentation introducing Cultural Studies as an interdisciplinary framework for literary and media analysis—exploring culture, social class and power, cultural hegemony and ideology, representation and identity, semiotics, and an applied case study of Crazy Rich Asians.',
      pdfPath: 'assets/presentations/cultural-studies.pdf',
      downloadPath: 'assets/presentations/cultural-studies.pptx',
      downloadName: 'cultural-studies.pptx',
      keywords: 'cultural studies literary criticism theories hegemony ideology representation semiotics crazy rich asians',
    },
  ],

  /* --------------------------------------------------------------------------
     CURRICULUM VITAE (PDF)
     Displayed on: curriculum-vitae.html & linked from index.html
     -------------------------------------------------------------------------- */
  curriculumVitae: {
    title: 'Curriculum Vitae — Gwen Leanne L. Sison, MEd',
    pdfPath: 'assets/cv/curriculum-vitae.pdf',
    downloadName: 'Curriculum-Vitae-Gwen-Leanne-L-Sison.pdf',
  },

  /* --------------------------------------------------------------------------
     REFLECTIONS & SYNTHESIS: Rotating Quotations
     Verbatim excerpts from Gwen Leanne L. Sison's Reflections & Synthesis essay
     Displayed on: reflections.html (beside steady assets/images/profile.jpg)
     -------------------------------------------------------------------------- */
  reflectionQuotes: [
    {
      quote:
        'My biggest realization is that literature is not a static museum of canonical texts; it is a living, breathing cultural, linguistic, and ideological practice.',
      author: 'Gwen Leanne L. Sison',
      source: 'Reimagining Literature and Literacy: A Personal Reflection on 21st-Century ELT',
    },
    {
      quote:
        'Ultimately, these genres taught me that embracing diverse forms of expression does not mean lowering academic standards; it means expanding my analytical toolkit to honor how 21st-century narratives actually work.',
      author: 'Gwen Leanne L. Sison',
      source: 'Contemporary Literary Genres: Expanding My Boundaries of Literature',
    },
    {
      quote:
        'Teaching literature in the 21st century is not merely about teaching students how to read words on a page—it is about empowering them to read the world, question representation, honor diverse lives, and use every communicative tool at their disposal to participate thoughtfully and compassionately in society.',
      author: 'Gwen Leanne L. Sison',
      source: 'Toward a More Critical and Multiliterate Future',
    },
  ],
};
