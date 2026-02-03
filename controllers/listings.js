const Listing=require("../models/listing");


module.exports.index=async(req,res)=>{
    const allListings=await Listing.find({});
    res.render("listings/index.ejs",{allListings});
};
module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new");
};



module.exports.showListing=async(req,res,next)=>{
    async(req,res)=>{
        try{
            const {id}=req.params;
            const listing=await Listing.findById(id).populate({path:"reviews",populate:{path:"author",} }).populate("owner");
            if(!listing) return res.status(404).send('Listing not found');
            res.render("listings/show",{listing});
            
        }catch(err){
            console.error(err);
            res.status(500).send(err.message);
        }
    }
};

module.exports.createListing=async(req,res)=>{
     async(req, res,next) => {
        try {
            let result=listingSchema.validate(req.body);
            console.log(result)
            const newlisting = new Listing(req.body.listing);
            newlisting.owner=req.user._id;
            await newlisting.save();
            req.flash("success","New listing Create d!");
            res.redirect("/listings");
        } catch (err) {
            next(err);
        }
    }
};

module.exports.renderEditForm=async(req,res,next)=>{
    async(req, res) => {
    try {
        
        const {id} = req.params;
        const listing = await Listing.findById(id);
        if (!listing) return res.status(404).send('Listing not found');
        res.render("listings/edit", {listing});
    } catch (err) {
        console.error(err);
        res.status(500).send(err.message);
    }
};
};

module.exports.updateListing=async(req,res)=>{
        let {id}=req.params;
        await Listing.findByIdAndUpdate(id,{...req.body.listing});
        req.flash("success","Listing Updated!");
        res.redirect(`/listings/${id}`);
    
};

module.exports.destroyListing=async(req,res)=>{
    
        const {id} = req.params;
        let deletedListing = await Listing.findByIdAndDelete(id);
        console.log(deletedListing)
        req.flash("success","Listing Deleted!")
        res.redirect("/listings");

    };
