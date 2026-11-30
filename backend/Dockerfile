FROM python:3.11-slim

WORKDIR /app

# Install deps first so Docker can cache this layer across code changes
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

# Flask's built-in server is fine for a hackathon demo; app.py already
# reads PORT from the environment, defaulting to 5000.
CMD ["python", "app.py"]
