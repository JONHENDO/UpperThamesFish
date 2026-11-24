d3.json("/api/fish").then(function(data) {
    // Bounds of the map image we're overlaying the scatterplot on
    const bounds = {
        minEasting: 379565,  // Bottom-left Easting
        minNorthing: 184183, // Bottom-left Northing
        maxEasting: 469969,  // Top-right Easting
        maxNorthing: 235558  // Top-right Northing
    };

    
    const stationMap = new Map();
    data.forEach(d => {
        const inBounds =
            d.easting >= bounds.minEasting &&
            d.easting <= bounds.maxEasting &&
            d.northing >= bounds.minNorthing &&
            d.northing <= bounds.maxNorthing;

        if (inBounds && !stationMap.has(d.site_name)) {
            stationMap.set(d.site_name, {
                site_name: d.site_name,
                easting: d.easting,
                northing: d.northing
            });
        }
    });
    const stations = Array.from(stationMap.values());

    
    const width = 900;
    const height = Math.round(
        width * ((bounds.maxNorthing - bounds.minNorthing) / (bounds.maxEasting - bounds.minEasting))
    );

    const svg = d3.select("#map-chart")
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .style("width", "100%")
        .style("height", "auto");

    //Background map image at static/img/mapzoomed2.png
    svg.append("image")
        .attr("href", "/static/img/mapzoomed2.png")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", width)
        .attr("height", height)
        .attr("preserveAspectRatio", "none");

    
    const x = d3.scaleLinear()
        .domain([bounds.minEasting, bounds.maxEasting])
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([bounds.minNorthing, bounds.maxNorthing])
        .range([height, 0]);

    
    svg.selectAll("circle")
        .data(stations)
        .enter()
        .append("circle")
        .attr("cx", d => x(d.easting))
        .attr("cy", d => y(d.northing))
        .attr("r", 5)
        .attr("fill", "#e63946")
        .attr("stroke", "#ffffff")
        .attr("stroke-width", 1.5)
        .style("cursor", "pointer")
        .on("mouseover", function() {
            d3.select(this).attr("r", 8).attr("fill", "#1d3557");
        })
        .on("mouseout", function() {
            d3.select(this).attr("r", 5).attr("fill", "#e63946");
        })
        .append("title")
        .text(d => d.site_name);
});