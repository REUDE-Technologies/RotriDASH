import sys
import os
sys.path.append(r'C:\Users\eshwa\Repos\R7\python')

from pdf_generator import generate_pdf
import pandas as pd

try:
    generate_pdf(None, {}, r'C:\Users\eshwa\Repos\R7\python\test_pdf.pdf')
    print("PDF generated successfully.")
except Exception as e:
    print(f"Error: {e}")
