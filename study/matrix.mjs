// Each condition and outcome keeps its identity when the visitor moves an edge.
export function rearrange(layout = {}, action) {
  if (action === 'transpose') return {
    transpose: !layout.transpose, rows: layout.cols, cols: layout.rows
  }
  return {...layout, [action]: !layout[action]}
}

export function project(area, layout = {}) {
  const axes = layout.transpose ? [area.y, area.x] : [area.x, area.y]
  function ordered(axis, reverse) {
    return {...axis, endpoints: reverse ? [...axis.endpoints].reverse() : axis.endpoints}
  }
  const x = ordered(axes[0], layout.cols)
  const y = ordered(axes[1], layout.rows)
  const cells = y.endpoints.flatMap(([row, rowLabel], i) =>
    x.endpoints.map(([col, colLabel], j) => {
      const id = layout.transpose ? area.cells[col][row] : area.cells[row][col]
      return {
        id, row:i + 1, column:j + 1, title:area.choices[id][0],
        conditions: x.label + ' · ' + colLabel + ' / ' + y.label + ' · ' + rowLabel
      }
    }))
  return {x, y, cells}
}
