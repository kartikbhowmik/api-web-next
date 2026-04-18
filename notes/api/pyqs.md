# APIs for PYQs Page 
- to get all pyq categories: "http://localhost:3000/api/v1/pyqs/categories" [GET]
- response: 
```json 
{
    "success": true,
    "message": "PYQs Categories fetched successfully",
    "data": [
        {
            "name": "All",
            "slug": "all"
        },
        {
            "name": "SSC",
            "slug": "ssc"
        },
        {
            "name": "Banking",
            "slug": "banking"
        },
        {
            "name": "Railway",
            "slug": "railway"
        },
        {
            "name": "Assam Police",
            "slug": "assam-police"
        },
        {
            "name": "West Bangal",
            "slug": "west-bangal"
        }
    ]
}
```

- to get pyq set data: "http://localhost:3000/api/v1/pyqs/[catname]/[page]" [GET]
```json
{
    "success": true,
    "message": "PYQ sets fetched from cache",
    "data": {
        "pyqSets": [
            {
                "id": 1,
                "icon": "📘",
                "name": "SSC GD",
                "description": "Comprehensive SSC previous year questions with full solutions for practice set 1",
                "slug": "ssc-gd"
            },
            {
                "id": 2,
                "icon": "📘",
                "name": "SSC MTS",
                "description": "Comprehensive SSC previous year questions with full solutions for practice set 1",
                "slug": "ssc-mts"
            },
            {
                "id": 3,
                "icon": "📘",
                "name": "SSC CHSL",
                "description": "Comprehensive SSC previous year questions with full solutions for practice set 1",
                "slug": "ssc-chsl"
            },
            {
                "id": 4,
                "icon": "📘",
                "name": "SSC CGL",
                "description": "Comprehensive SSC previous year questions with full solutions for practice set 1",
                "slug": "ssc-cgl"
            },
            {
                "id": 5,
                "icon": "📘",
                "name": "SSC Steno",
                "description": "Comprehensive SSC previous year questions with full solutions for practice set 1",
                "slug": "ssc-steno"
            },
            {
                "id": 6,
                "icon": "📘",
                "name": "SSC CPO",
                "description": "Comprehensive SSC previous year questions with full solutions for practice set 1",
                "slug": "ssc-cpo"
            }
        ],
        "pagination": {
            "totalCount": 12,
            "totalPage": 2,
            "currentPage": 1
        }
    }
}
```