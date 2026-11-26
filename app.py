from flask import Flask, render_template, jsonify
import json

app = Flask(__name__)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/map/")
def map_view():
    return render_template("map.html")

@app.route("/line/")
def line_view():
    return render_template("line.html")


@app.route("/bar/")
def bar_view():
    return render_template("bar.html")

@app.route("/api/fish", methods=["GET"])
def get_fish():
    with open("data/upper_thames_fish.json", encoding="utf-8") as f:
        data = json.load(f)
    return jsonify(data)