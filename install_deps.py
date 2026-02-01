import subprocess
import sys
import os

def install(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package, "--user"])

try:
    import nltk
    print("nltk already installed")
except ImportError:
    print("Installing nltk...")
    install("nltk")

try:
    import numpy
    print("numpy already installed")
except ImportError:
    print("Installing numpy...")
    install("numpy")
