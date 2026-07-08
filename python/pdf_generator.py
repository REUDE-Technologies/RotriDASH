from reportlab.platypus import BaseDocTemplate, PageTemplate, Frame, Paragraph, Table, TableStyle, PageBreak, Spacer, NextPageTemplate, Image
from reportlab.platypus.tableofcontents import TableOfContents
import io
import pandas as pd
import plotly.graph_objects as go
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter

def _generate_chart_image_dynamic(df, x_col, y_col):
    fig = go.Figure()
    if x_col in df.columns and y_col in df.columns:
        # Sample down to 10k points max to avoid massive memory usage for plotly
        plot_df = df if len(df) <= 10000 else df.sample(10000).sort_index()
        fig.add_trace(go.Scatter(x=plot_df[x_col], y=plot_df[y_col], mode='lines', name=f'{y_col} vs {x_col}'))
        fig.update_layout(title=f'{y_col} vs {x_col}', width=500, height=300)
    else:
        fig.add_annotation(text=f"Columns '{x_col}' or '{y_col}' not found in data.", showarrow=False)
        fig.update_layout(title='Error: Missing Data', width=500, height=300)
    return fig.to_image(format="png")

def _generate_chart_image():
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=[1, 2, 3], y=[4, 5, 6], mode='lines', name='Sample Data'))
    fig.update_layout(title='Sample Chart (No Template/Data)', width=500, height=300)
    return fig.to_image(format="png")

def generate_pdf(data_df, report_config, output_path):
    """
    Generates a PDF report with Cover, TOC, and a Data Table.
    """
    styles = getSampleStyleSheet()
    
    class MyDocTemplate(BaseDocTemplate):
        def __init__(self, filename, **kw):
            self.allowSplitting = 0
            super().__init__(filename, **kw)
            
        def afterFlowable(self, flowable):
            if flowable.__class__.__name__ == 'Paragraph':
                text = flowable.getPlainText()
                style = flowable.style.name
                if style == 'Heading1':
                    self.notify('TOCEntry', (0, text, self.page))
                if style == 'Heading2':
                    self.notify('TOCEntry', (1, text, self.page))

    doc = MyDocTemplate(output_path, pagesize=letter)
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id='normal')
    
    def cover_page_func(canvas, doc):
        canvas.saveState()
        company_name = report_config.get("company_name", "Default Company") if report_config else "Default Company"
        org_id = report_config.get("org_id") if report_config else None
        
        logo_path = None
        if org_id:
            import os
            potential_path = f"C:\\Users\\eshwa\\Repos\\R7\\data\\logos\\{org_id}_logo.png"
            if os.path.exists(potential_path):
                logo_path = potential_path
                
        if logo_path:
            try:
                canvas.drawImage(logo_path, letter[0]/2.0 - 50, letter[1]/2.0 + 120, width=100, height=100, preserveAspectRatio=True, mask='auto')
            except Exception as e:
                print(f"Failed to draw logo: {e}")

        canvas.setFont('Helvetica-Bold', 24)
        canvas.drawCentredString(letter[0]/2.0, letter[1]/2.0 + 50, "Drone Telemetry Report")
        canvas.setFont('Helvetica', 14)
        canvas.drawCentredString(letter[0]/2.0, letter[1]/2.0, f"Prepared for: {company_name}")
        canvas.restoreState()

    cover_template = PageTemplate(id='Cover', frames=frame, onPage=cover_page_func)
    normal_template = PageTemplate(id='Normal', frames=frame)
    doc.addPageTemplates([cover_template, normal_template])
    
    story = []
    
    # 1. Cover Page
    story.append(NextPageTemplate('Cover'))
    story.append(Spacer(1, 1)) # Trigger cover frame
    story.append(NextPageTemplate('Normal'))
    story.append(PageBreak())

    # 2. Table of Contents
    toc = TableOfContents()
    toc.levelStyles = [
        ParagraphStyle(fontName='Helvetica-Bold', fontSize=14, name='TOCHeading1', leftIndent=20, firstLineIndent=-20, spaceBefore=5, leading=16),
        ParagraphStyle(fontName='Helvetica', fontSize=12, name='TOCHeading2', leftIndent=40, firstLineIndent=-20, spaceBefore=0, leading=12),
    ]
    story.append(Paragraph("Table of Contents", styles['Heading1']))
    story.append(toc)
    story.append(PageBreak())

    # 3. Data Section
    story.append(Paragraph("1. Data Summary", styles['Heading1']))
    story.append(Spacer(1, 12))

    # Parse data_df (which is actually a list of file paths)
    dfs = []
    if isinstance(data_df, list):
        for fp in data_df:
            if str(fp).endswith('.csv'):
                try:
                    dfs.append(pd.read_csv(fp))
                except Exception:
                    pass
                    
    if dfs:
        df = pd.concat(dfs, ignore_index=True)
    else:
        df = pd.DataFrame()

    data = [
        ['Parameter', 'Value', 'Unit'],
    ]
    
    if not df.empty:
        data.append(['Total Rows', str(len(df)), 'rows'])
        numeric_cols = df.select_dtypes(include='number').columns
        if len(numeric_cols) > 0:
            first_col = numeric_cols[0]
            data.append([f'Max {first_col}', str(df[first_col].max()), ''])
        if isinstance(data_df, list):
            data.append(['Uploaded Files', str(len(data_df)), 'count'])
    else:
        data.append(['Data Present', 'No valid CSV data parsed', ''])
            
    t = Table(data)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(t)
    
    # 4. Charts Section
    story.append(PageBreak())
    story.append(Paragraph("2. Charts", styles['Heading1']))
    story.append(Spacer(1, 12))
    
    saved_graphs = []
    if report_config and "template" in report_config and "saved_graphs" in report_config["template"]:
        saved_graphs = report_config["template"]["saved_graphs"]
        
    if not df.empty and saved_graphs:
        for idx, graph in enumerate(saved_graphs):
            x_col = graph.get("xAxis", "")
            y_col = graph.get("yAxis", "")
            if not x_col or not y_col:
                continue
            try:
                img_bytes = _generate_chart_image_dynamic(df, x_col, y_col)
                img = Image(io.BytesIO(img_bytes), width=500, height=300)
                story.append(img)
                story.append(Spacer(1, 12))
            except Exception as e:
                story.append(Paragraph(f"Could not generate chart '{x_col} vs {y_col}': {str(e)}", styles['Normal']))
    else:
        # Fallback if no valid configuration or empty data
        try:
            img_bytes = _generate_chart_image()
            img = Image(io.BytesIO(img_bytes), width=500, height=300)
            story.append(img)
        except Exception as e:
            story.append(Paragraph(f"Could not generate chart: {str(e)}", styles['Normal']))
    
    doc.multiBuild(story)
    
    return output_path
