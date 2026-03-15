def format_place(place):

    lat = place["geometry"]["location"]["lat"]
    lng = place["geometry"]["location"]["lng"]

    map_embed = f"https://www.google.com/maps?q={lat},{lng}&output=embed"

    direction = f"https://www.google.com/maps/dir/?api=1&destination={lat},{lng}"

    return {
        "name": place["name"],
        "address": place["formatted_address"],
        "map_embed": map_embed,
        "direction": direction
    }