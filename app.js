require("dotenv").config();   // ← MUST BE FIRST




const express=require("express");
const app=express();
const mongoose =require("mongoose");
// Allow populating paths even if strictPopulate is enabled in newer Mongoose versions
mongoose.set('strictPopulate', false);
const Listing=require("./models/listing.js");
const path=require("path");
const methodOverride=require("method-override");
const ejsmate=require("ejs-mate");
const ExpressError=require("./utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("./schema.js");
const Review=require("./models/review.js");
const listings=require("./routes/listing.js");
const reviews=require("./routes/review.js");
const userRouter=require("./routes/user.js");

const session=require("express-session");
const MongoStore=require("connect-mongo").default;
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const dbUrl=process.env.ATLASDB_URL;

main().then(()=>{
    console.log("connected to db")

    



}).catch((err)=>{
    console.log(err);
});
async function main(){
    await mongoose.connect(dbUrl);
}
app.set("view engine","ejs");
app.engine("ejs",ejsmate);
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname,"/public")));

const store=MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{secret:process.env.SECRET,

    },
    touchAfter:24*3600,
});

store.on("error",()=>{
    console.log("error in mongo session store",err);
});


const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires: new Date(Date.now()+7*24*60*1000),
        maxAge:7*24*60*1000,
        httpOnly:true,
    },
};



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// app.get("/",(req,res)=>{
// res.send("hi iam root");
// });

const validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let msg = error.details.map(el => el.message).join(",");
        return next(new Error(msg));
    }
    next();
};
app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser=req.user;
    next();
})

// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student2gmail.com",
//         username:"delta-student"
//     });
//    let registeredUser=await User.register(fakeUser,"helloworld");
//    res.send(registeredUser);
// });


app.get("/",(req,res)=>{
    res.redirect("/listings");
});

app.use("/listings",listings);
app.use("/listings/:id/reviews",reviews);
app.use("/",userRouter);

// //index route

// app.get("/listings", async(req,res)=>{
//     const allListings=await Listing.find({});
//     res.render("listings/index",{allListings});
// });



// //new route
// app.get("/listings/new",(req,res)=>{
//     res.render("listings/new");

// });

// // show route (match the path used in the index view: /listings/:id)
// app.get("/listings/:id",async(req,res)=>{
//     try{
//         const {id}=req.params;
//         const listing=await Listing.findById(id).populate('reviews');
//         if(!listing) return res.status(404).send('Listing not found');
//         res.render("listings/show",{listing});
//     }catch(err){
//         console.error(err);
//         res.status(500).send(err.message);
//     }
// });

// //create route

// app.post("/listings", async(req, res,next) => {
//     try {
//         let result=listingSchema.validate(req.body);
//         console.log(result)
//         const newlisting = new Listing(req.body.listing);
//         await newlisting.save();
//         res.redirect("/listings");
//     } catch (err) {
//         console.error(err);
//         res.status(500).send(err.message);
//         // next(err);
//     }
// });

// //edit route
// app.get("/listings/:id/edit", async(req, res) => {
//     try {
        
//         const {id} = req.params;
//         const listing = await Listing.findById(id);
//         if (!listing) return res.status(404).send('Listing not found');
//         res.render("listings/edit", {listing});
//     } catch (err) {
//         console.error(err);
//         res.status(500).send(err.message);
//     }
// });

// //updates route

// app.put("/listings/:id", async(req, res) => {
//     try {
//         const {id} = req.params;
//         await Listing.findByIdAndUpdate(id, {...req.body.listing});
//         res.redirect(`/listings/${id}`);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send(err.message);
//     }
// });
// //delete route

// app.delete("/listings/:id", async(req, res) => {
//     try {
//         const {id} = req.params;
//         const deletedListing = await Listing.findByIdAndDelete(id);
        
//         res.redirect("/listings");
//     } catch (err) {
//         console.error(err);
//         res.status(500).send(err.message);
//     }
// //     let { id } = req.params;
// //   let deletedListing = await Listing.findByIdAndDelete(id);
// //   console.log(deletedListing);
// //   res.redirect("/listings");
// });


//reviews
// app.post("/listings/:id/reviews",async(req,res)=>{
// let listing=await Listing.findById(req.params.id);
// let newReview=new Review(req.body.review);

// listing.reviews.push(newReview);
// await newReview.save();
// await listing.save();

// console.log("new review saved");
// res.send("new review recived");

// });



//     let samplelisting=new listing({
//         title:"my new villa",
//         description:"by the beach",
//         price:1200,
//         location:"ganjam, odisha",
//         country:"india",
//     });
// await samplelisting.save();
// console.log(samplelisting);
// res.send('successfully testing');
//     });
app.use((err,req,res,next)=>{
    console.error('Unhandled error:', err);
    res.status(500).send(err.message || "Something went wrong");
});

const PORT = process.env.PORT || 8080;
app.listen(PORT,()=>{
console.log("server is listening in port " + PORT);
});
