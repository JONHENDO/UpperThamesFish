d3.json("/api/fish").then(function(data) {
    //Find top 12 Fish counts by species
    const totalFish = d3.sum(data, d => d.count);
    const speciesData = Array.from(
        d3.rollup(data, v => d3.sum(v, d => d.count), d => d.species),
        ([species, count]) => ({
            species,
            count,
            pct: ((count / totalFish) * 100).toFixed(1)
        })
    )
    .sort((a, b) => d3.descending(a.count, b.count))
    .slice(0, 12);

    //Chart margins and dimensions
    const width = 928;
    const height = 520;
    const marginTop = 30;
    const marginRight = 20;
    const marginBottom = 110;
    const marginLeft = 65;

    //Declare the x (horizontal position) scale
    const x = d3.scaleBand()
        .domain(d3.groupSort(speciesData, ([d]) => -d.count, d => d.species)) // descending
        .range([marginLeft, width - marginRight])
        .padding(0.15);

    //Declare the y (vertical position) scale
    const y = d3.scaleLinear()
        .domain([0, d3.max(speciesData, d => d.count)]).nice()
        .range([height - marginBottom, marginTop]);

    //Create the SVG container inside #bar-chart
    const svg = d3.select("#bar-chart")
        .append("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [0, 0, width, height])
        .attr("style", "max-width: 100%; height: auto;");

    //Add a rect for each bar with hover highlight and tooltip
    svg.append("g")
        .attr("fill", "#004777")
      .selectAll()
      .data(speciesData)
      .join("rect")
        .attr("x", d => x(d.species))
        .attr("y", d => y(d.count))
        .attr("height", d => y(0) - y(d.count))
        .attr("width", x.bandwidth())
        .style("cursor", "pointer")
        .on("mouseover", function() {
            d3.select(this).attr("fill", "#00558f");
        })
        .on("mouseout", function() {
            d3.select(this).attr("fill", "#004777");
        })
        .append("title")
        .text(d => `${d.species}\nTotal Count: ${d.count.toLocaleString()} (${d.pct}%)`);

    //Add the x-axis with angled species labels so no overlap
    svg.append("g")
        .attr("transform", `translate(0,${height - marginBottom})`)
        .call(d3.axisBottom(x).tickSizeOuter(0))
        .selectAll("text")
        .attr("transform", "rotate(-35)")
        .style("text-anchor", "end");

    //Add the y-axis and top label
    svg.append("g")
        .attr("transform", `translate(${marginLeft},0)`)
        .call(d3.axisLeft(y))
        .call(g => g.select(".domain").remove())
        .call(g => g.append("text")
            .attr("x", -marginLeft)
            .attr("y", 14)
            .attr("fill", "currentColor")
            .attr("text-anchor", "start")
            .text("↑ Total Fish Count"));
});