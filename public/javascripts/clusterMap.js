// Guard: check maptilersdk is loaded
if (typeof maptilersdk === 'undefined') {
  console.error('MapTiler SDK not loaded. Check CDN link and CSP.');
} else if (!maptilerApiKey || maptilerApiKey === 'undefined') {
  console.error('MapTiler API key is missing or undefined.');
} else if (!campgroundsGeoJSON || !campgroundsGeoJSON.features || campgroundsGeoJSON.features.length === 0) {
  console.warn('No valid campgrounds to display on the map.');
} else {
  console.log('Initializing cluster map with', campgroundsGeoJSON.features.length, 'campgrounds...');

  maptilersdk.config.apiKey = maptilerApiKey;

  const map = new maptilersdk.Map({
    container: 'cluster-map',
    style: maptilersdk.MapStyle.STREETS,
    center: [-98.5795, 39.8283], // Center of USA
    zoom: 3
  });

  map.on('load', () => {
    console.log('Map loaded. Adding cluster source...');

    map.addSource('campgrounds', {
      type: 'geojson',
      data: campgroundsGeoJSON,
      cluster: true,
      clusterMaxZoom: 14,
      clusterRadius: 50
    });

    // Cluster circles
    map.addLayer({
      id: 'clusters',
      type: 'circle',
      source: 'campgrounds',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': [
          'step',
          ['get', 'point_count'],
          '#00BCD4',
          10, '#2196F3',
          30, '#3F51B5'
        ],
        'circle-radius': [
          'step',
          ['get', 'point_count'],
          15,
          10, 20,
          30, 25
        ]
      }
    });

    // Cluster count labels
    map.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: 'campgrounds',
      filter: ['has', 'point_count'],
      layout: {
        'text-field': '{point_count_abbreviated}',
        'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        'text-size': 12
      },
      paint: {
        'text-color': '#ffffff'
      }
    });

    // Individual unclustered points
    map.addLayer({
      id: 'unclustered-point',
      type: 'circle',
      source: 'campgrounds',
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': '#11b4da',
        'circle-radius': 6,
        'circle-stroke-width': 1,
        'circle-stroke-color': '#fff'
      }
    });

    // Click cluster → zoom in to disperse dots (callback API for v1.x)
    map.on('click', 'clusters', (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      if (!features.length) return;
      const clusterId = features[0].properties.cluster_id;
      const center = features[0].geometry.coordinates;

      map.getSource('campgrounds').getClusterExpansionZoom(clusterId, (err, zoom) => {
        if (err) return;
        map.easeTo({ center, zoom });
      });
    });

    // Click individual point → popup
    map.on('click', 'unclustered-point', (e) => {
      const coordinates = e.features[0].geometry.coordinates.slice();
      const { popUpMarkup } = e.features[0].properties;

      // Adjust for map wrapping
      while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
        coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
      }

      map.easeTo({ center: coordinates, zoom: map.getZoom() + 2 });

      new maptilersdk.Popup()
        .setLngLat(coordinates)
        .setHTML(popUpMarkup)
        .addTo(map);
    });

    map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });
    map.on('mouseenter', 'unclustered-point', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'unclustered-point', () => { map.getCanvas().style.cursor = ''; });

    console.log('Cluster map layers added successfully.');
  });

  map.on('error', (e) => {
    console.error('MapTiler map error:', e);
  });
}
