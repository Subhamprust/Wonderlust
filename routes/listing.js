const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const {listingSchema}=require("../schema.js");

const Listing=require("../models/listing.js");
const {isLoggedIn,isOwner}=require("../middleware.js");
 const multer=require("multer");
 const {storage}=require("../cloudConfig.js");
 const upload=multer({storage});
// const validateListing = (req, res, next) => {
//     let { error } = listingSchema.validate(req.body);
//     if (error) {
//         let msg = error.details.map(el => el.message).join(",");
//         return next(new Error(msg));
//     }
//     next();
// };


const validateListing = (req, res, next) => {
  if (!req.body.listing) {
    throw new ExpressError("Listing data missing", 400);
  }
  const { error } = listingSchema.validate(req.body);
  if (error) {
    const msg = error.details.map(el => el.message).join(",");
    throw new ExpressError(msg, 400);
  }
  next();
};

 router.get("/", async(req,res)=>{
    const allListings=await Listing.find({});
    res.render("listings/index",{allListings});
});

//search route
router.get("/search", async(req,res)=>{
    try {
        const searchQuery = req.query.q;
        
        if (!searchQuery) {
            return res.redirect("/listings");
        }

        // Search by title, location, or country (case-insensitive)
        const allListings = await Listing.find({
            $or: [
                { title: { $regex: searchQuery, $options: 'i' } },
                { location: { $regex: searchQuery, $options: 'i' } },
                { country: { $regex: searchQuery, $options: 'i' } },
                { description: { $regex: searchQuery, $options: 'i' } }
            ]
        });

        res.render("listings/index", {allListings});
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});




//new route
router.get("/new",isLoggedIn,(req,res)=>{
    res.render("listings/new");

});

// show route (match the path used in the index view: /listings/:id)
router.get("/:id",async(req,res)=>{
    try{
        const {id}=req.params;
        const listing=await Listing.findById(id).populate({path:"reviews",populate:{path:"author",} }).populate("owner");
        if(!listing) return res.status(404).send('Listing not found');
        res.render("listings/show",{listing});
        
    }catch(err){
        console.error(err);
        res.status(500).send(err.message);
    }
});

//create route

// router.post("/",isLoggedIn, validateListing, wrapAsync(async(req, res,next) => {
//     try {
//         // let result=listingSchema.validate(req.body);
//         // console.log(result)
//         const newlisting = new Listing(req.body.listing);
//         newlisting.owner=req.user._id;
//         await newlisting.save();
//         
//         req.flash("success","New listing Created!");
//         res.redirect("/listings");
//     } catch (err) {
//         console.error(err);
//         res.status(500).send(err.message);
//          next(err);
//     }
// }));



router.post(
  "/",
  isLoggedIn,
  upload.single("listing[image]"), // multer FIRST
  validateListing,                 // validation AFTER multer
  wrapAsync(async (req, res) => {

    
     
    // res.send(req.file);
    let url=req.file.path;
    let filename=req.file.filename;


    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    if (req.file) {
      newListing.image = {
        url: req.file.path,
        filename: req.file.filename,
      };
    }

    newListing.image={url,filename};
    await newListing.save();

    req.flash("success", "New listing Created!");
    res.redirect("/listings");
  })
);



//edit route
router.get("/:id/edit",isLoggedIn,isOwner, async(req, res) => {
    try {
        
        const {id} = req.params;
        const listing = await Listing.findById(id);
        if (!listing) return res.status(404).send('Listing not found');
        let originalImageurl=listing.image.url;
 originalImageurl=originalImageurl.replace("/upload","/upload/h_300,w_200/");
        res.render("listings/edit", {listing,originalImageurl});
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});

//update route

router.put("/:id",isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,wrapAsync( async(req, res) => {
    
    // if(req.file){
    //     listingData.image={
    //         url:req.file.path,
    //         filename:req.file.filename
    //     };
    // }
    const {id}=req.params;
    const listing=await Listing.findByIdAndUpdate(id,req.body.listing);
if( typeof req.file!=='undefined' && req.file){
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    await listing.save();
}

    let listingData=req.body.listing;
    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`);
})
);
//delete route

router.delete("/:id",isLoggedIn,isOwner, async(req, res) => {
    try {
        const {id} = req.params;
        const deletedListing = await Listing.findByIdAndDelete(id);
        req.flash("success","Listing Deleted!")
        res.redirect("/listings");
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
});
module.exports=router;