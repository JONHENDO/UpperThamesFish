d3.json("/api/fish").then(function(data) {
    //Sort valid years and top 5 fish by count
    const valid = data.filter(d => d.year > 0);
    const topSpecies = Array.from(
        d3.rollup(valid, v => d3.sum(v, d => d.count), d => d.species),
        ([species, total]) => ({ species, total })
    ).sort((a, b) => d3.descending(a.total, b.total)).slice(0, 5).map(d => d.species);

    const years = Array.from(new Set(valid.map(d => d.year))).sort(d3.ascending);

    //Group annual totals by species
    const series = topSpecies.map(species => {
        const byYear = d3.rollup(valid.filter(d => d.species === species), v => d3.sum(v, d => d.count), d => d.year);
        return { species, values: years.map(year => ({ year, count: byYear.get(year) || 0 })) };
    });

    //Setup SVG canvas
    const margin = { top: 20, right: 170, bottom: 40, left: 60 };
    const width = 850 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

    const svg = d3.select("#line-chart")
        .append("svg")
        .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .style("width", "100%")
        .style("height", "auto")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    //Axis and scales
    const x = d3.scaleLinear().domain(d3.extent(years)).range([0, width]);
    const y = d3.scaleLinear().domain([0, d3.max(series, s => d3.max(s.values, v => v.count))]).nice().range([height, 0]);
    const color = d3.scaleOrdinal(d3.schemeTableau10).domain(topSpecies);

    svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).tickFormat(d3.format("d")));
    svg.append("g").call(d3.axisLeft(y));

    const line = d3.line().x(d => x(d.year)).y(d => y(d.count));

    //Draw the lines, points, tooltips and key
    series.forEach((s, i) => {
        svg.append("path")
            .datum(s.values)
            .attr("fill", "none")
            .attr("stroke", color(s.species))
            .attr("stroke-width", 2)
            .attr("d", line);

        svg.selectAll(null)
            .data(s.values)
            .enter().append("circle")
            .attr("cx", d => x(d.year))
            .attr("cy", d => y(d.count))
            .attr("r", 4)
            .attr("fill", color(s.species))
            .append("title")
            .text(d => `${s.species} (${d.year}): ${d.count}`);

        svg.append("text")
            .attr("x", width + 12)
            .attr("y", i * 22 + 12)
            .style("fill", color(s.species))
            .style("font-size", "12px")
            .text(s.species);
    });
});