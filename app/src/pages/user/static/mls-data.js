/* The four practice listings of the MLS warm up (was inline in mls.html). */
export const MLS = {
  tx:{ flag:"TX", state:"Texas", form:"HAR / TREC listing input",
    sampleRemarks:"Stunning two-story home in the master-planned Tamarron community of Katy! Light-filled open floor plan, island kitchen, spacious primary suite, and a covered patio perfect for entertaining. Zoned to highly rated schools with resort-style amenities, lakes, and trails. Easy access to the Grand Parkway. Schedule your private showing today!",
    fields:{
      status:"Active", price:"359900",
      type:"Single-Family Detached", street:"2931 McDonough Way", city:"Katy", st:"TX", zip:"77494",
      county:"Fort Bend", subdivision:"Tamarron Sec 9", parcel:"Lot 11, Block 1",
      beds:"", bathsF:"", bathsH:"", sqft:"", lot:"", year:"", garage:"", stories:"",
      schools:"Lamar Consolidated ISD", hoa:"Yes", hoafee:"", terms:"Conventional / Cash",
      seller:"Steven Burdick", buyers:"Joseph & Deanna Whempner", remarks:""
    },
    blanks:["beds","bathsF","bathsH","sqft","year","garage","hoafee","remarks"] },

  ca:{ flag:"CA", state:"California", form:"CRMLS / TheMLS listing input",
    sampleRemarks:"Rare opportunity in prime Beverly Grove! This character-rich residence blends classic Spanish details with modern updates, moments from The Grove, Beverly Hills, and the city's best dining. Generous living spaces, abundant natural light, and a private outdoor retreat. A landmark location for the discerning buyer. Shown by appointment only.",
    fields:{
      status:"Active", price:"3995000",
      type:"Single-Family Residence", street:"139 S Edinburgh Ave", city:"Los Angeles", st:"CA", zip:"90048",
      county:"Los Angeles", subdivision:"Beverly Grove", parcel:"APN 5511-023-009",
      beds:"", bathsF:"", bathsH:"", sqft:"", lot:"", year:"", garage:"", stories:"",
      schools:"Los Angeles Unified", hoa:"No", hoafee:"0", terms:"Cash (no loan contingency)",
      seller:"The Randall Trust", buyers:"Eli Levy & Michael Zargarian", remarks:""
    },
    blanks:["beds","bathsF","bathsH","sqft","year","stories","remarks"] },

  va:{ flag:"VA", state:"Virginia", form:"REIN MLS listing input",
    sampleRemarks:"Welcome to 4232 Maplehurst Road in the established Timberlake community of Virginia Beach! This well-kept home offers comfortable living spaces, a flexible layout, and a convenient location near shopping, dining, and major routes. Community-maintained grounds and a low-maintenance lifestyle. Schedule your private tour today — bring your pickiest buyers!",
    fields:{
      status:"Active", price:"299900",
      type:"Single-Family Residence (CIC/POA)", street:"4232 Maplehurst Road", city:"Virginia Beach", st:"VA", zip:"23462",
      county:"Virginia Beach (city)", subdivision:"Timberlake Sec 5", parcel:"Block A, Lot 15",
      beds:"", bathsF:"", bathsH:"", sqft:"", lot:"", year:"", garage:"", stories:"",
      schools:"Virginia Beach City Public Schools", hoa:"Yes", hoafee:"", terms:"Conventional / Cash",
      seller:"Jemal Tamem", buyers:"Diane Nwaonicha", remarks:""
    },
    blanks:["beds","bathsF","bathsH","sqft","year","garage","stories","hoafee","remarks"] },

  ny:{ flag:"NY", state:"New York", form:"NYS Alliance / UNYREIS listing input",
    sampleRemarks:"Charming move-in-ready townhouse in sought-after Beacon Hills, Penfield. Two bedrooms, an updated half bath on the main level, and a bright open layout. Low-maintenance living with HOA-managed exterior and grounds, zoned to Webster schools. Estate sale — sold as-is. Delayed negotiations; please include proof of funds or lender pre-approval with offers.",
    fields:{
      status:"Active", price:"179900",
      type:"Condo / Townhouse", street:"15 Braintree Crescent", city:"Penfield", st:"NY", zip:"14526",
      county:"Monroe", subdivision:"Beacon Hills Townhouses", parcel:"264200-109-050-0003-036-000-000B",
      beds:"2", bathsF:"1", bathsH:"1", sqft:"1301", lot:"0.04 ac", year:"1979", garage:"1 / Attached", stories:"1",
      schools:"Webster CSD", hoa:"Yes", hoafee:"", terms:"Conventional / Cash",
      seller:"Estate of Adele Elizabeth Shepard", buyers:"Olivia Pitton", remarks:""
    },
    blanks:["hoafee","remarks"] }
};
